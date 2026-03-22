import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface UserAnswer {
  questionId: string;
  answer: unknown;
}

interface SubmitRequest {
  shareId: string;
  studentName: string;
  answers: UserAnswer[];
  timeSpentMs?: number;
}

function gradeQuestion(question: any, userAnswer: unknown): { isCorrect: boolean; pointsEarned: number } {
  const points = question.points || 1;

  switch (question.type) {
    case "multiple_choice_single":
    case "audio":
    case "picture":
    case "video":
      return {
        isCorrect: userAnswer === question.correctAnswer,
        pointsEarned: userAnswer === question.correctAnswer ? points : 0,
      };

    case "true_false":
      return {
        isCorrect: userAnswer === question.correctAnswer,
        pointsEarned: userAnswer === question.correctAnswer ? points : 0,
      };

    case "numeric": {
      const numAnswer = Number(userAnswer);
      const correct = Math.abs(numAnswer - question.correctAnswer) <= (question.tolerance || 0);
      return { isCorrect: correct, pointsEarned: correct ? points : 0 };
    }

    case "short_answer": {
      const answers = question.correctAnswers as string[];
      const ua = String(userAnswer || "");
      const isCorrect = question.caseSensitive
        ? answers.includes(ua)
        : answers.some((a: string) => a.toLowerCase() === ua.toLowerCase());
      return { isCorrect, pointsEarned: isCorrect ? points : 0 };
    }

    case "multiple_choice_multiple": {
      const correct = new Set(question.correctAnswers as string[]);
      const user = new Set(Array.isArray(userAnswer) ? userAnswer : []);
      const isCorrect = correct.size === user.size && [...correct].every((c) => user.has(c));
      // Partial credit: fraction of correct selections
      if (isCorrect) return { isCorrect: true, pointsEarned: points };
      const correctSelected = [...correct].filter((c) => user.has(c)).length;
      const wrongSelected = [...user].filter((u) => !correct.has(u)).length;
      const partial = Math.max(0, (correctSelected - wrongSelected) / correct.size);
      return { isCorrect: false, pointsEarned: Math.round(partial * points * 100) / 100 };
    }

    case "matching": {
      const pairs = question.pairs as Record<string, string>;
      const userPairs = (userAnswer || {}) as Record<string, string>;
      const keys = Object.keys(pairs);
      let correctCount = 0;
      keys.forEach((k) => {
        if (userPairs[k] === pairs[k]) correctCount++;
      });
      const allCorrect = correctCount === keys.length;
      return {
        isCorrect: allCorrect,
        pointsEarned: allCorrect ? points : Math.round((correctCount / keys.length) * points * 100) / 100,
      };
    }

    case "ordering": {
      const correctOrder = question.correctOrder as string[];
      const userOrder = Array.isArray(userAnswer) ? userAnswer : [];
      const isCorrect = JSON.stringify(correctOrder) === JSON.stringify(userOrder);
      return { isCorrect, pointsEarned: isCorrect ? points : 0 };
    }

    case "fill_in_blank":
    case "word_bank": {
      const blanks = question.blanks as Array<{ correctAnswer: string }>;
      const userBlanks = Array.isArray(userAnswer) ? userAnswer : [];
      let correctCount = 0;
      blanks.forEach((blank, i) => {
        const ua = String(userBlanks[i] || "").trim().toLowerCase();
        if (ua === blank.correctAnswer.trim().toLowerCase()) correctCount++;
      });
      const allCorrect = correctCount === blanks.length;
      return {
        isCorrect: allCorrect,
        pointsEarned: allCorrect ? points : Math.round((correctCount / blanks.length) * points * 100) / 100,
      };
    }

    case "error_identification": {
      return {
        isCorrect: userAnswer === question.errorWord,
        pointsEarned: userAnswer === question.errorWord ? points : 0,
      };
    }

    case "highlight_word": {
      const correctWords = new Set((question.correctWords as string[]).map((w: string) => w.toLowerCase()));
      const userWords = new Set(
        (Array.isArray(userAnswer) ? userAnswer : []).map((w: string) => String(w).toLowerCase())
      );
      const isCorrect = correctWords.size === userWords.size && [...correctWords].every((w) => userWords.has(w));
      return { isCorrect, pointsEarned: isCorrect ? points : 0 };
    }

    case "multiple_choice_image": {
      return {
        isCorrect: userAnswer === question.correctAnswer,
        pointsEarned: userAnswer === question.correctAnswer ? points : 0,
      };
    }

    case "reading_comprehension":
    case "multi_part": {
      const subs = question.subQuestions as Array<{ id: string; correctAnswer: string; points: number }>;
      const userSubs = (userAnswer || {}) as Record<string, string>;
      let earned = 0;
      let totalSub = 0;
      subs.forEach((sq) => {
        totalSub += sq.points;
        if (userSubs[sq.id] === sq.correctAnswer) earned += sq.points;
      });
      return {
        isCorrect: earned === totalSub,
        pointsEarned: earned,
      };
    }

    case "crossword": {
      const clues = question.clues as Array<{ id: string; answer: string }>;
      const userClues = (userAnswer || {}) as Record<string, string>;
      let correctCount = 0;
      clues.forEach((clue) => {
        if (String(userClues[clue.id] || "").toLowerCase() === clue.answer.toLowerCase()) correctCount++;
      });
      const allCorrect = correctCount === clues.length;
      return {
        isCorrect: allCorrect,
        pointsEarned: allCorrect
          ? points
          : Math.round((correctCount / clues.length) * points * 100) / 100,
      };
    }

    default:
      return { isCorrect: false, pointsEarned: 0 };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body: SubmitRequest = await req.json();
    const { shareId, studentName, answers, timeSpentMs } = body;

    // Validate input
    const name = (studentName || "").trim().slice(0, 100);
    if (!name) {
      return new Response(JSON.stringify({ error: "Name is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!shareId || !Array.isArray(answers)) {
      return new Response(JSON.stringify({ error: "Invalid request" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // --- Rate limiting: max 5 submissions per shareId per IP per hour ---
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("cf-connecting-ip") || "unknown";

    // Cleanup old entries first
    await supabase.from("submission_rate_limits")
      .delete()
      .lt("submitted_at", new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString());

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count: recentCount } = await supabase
      .from("submission_rate_limits")
      .select("*", { count: "exact", head: true })
      .eq("share_id", shareId)
      .eq("client_ip", clientIp)
      .gte("submitted_at", oneHourAgo);

    if ((recentCount ?? 0) >= 5) {
      return new Response(JSON.stringify({ error: "Too many submissions. Please try again later." }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Record this submission attempt
    await supabase.from("submission_rate_limits").insert({
      share_id: shareId,
      client_ip: clientIp,
    });

    // Fetch quiz data server-side
    const { data: quiz, error: quizError } = await supabase
      .from("shared_quizzes")
      .select("quiz_data")
      .eq("share_id", shareId)
      .gt("expires_at", new Date().toISOString())
      .single();

    if (quizError || !quiz) {
      return new Response(JSON.stringify({ error: "Quiz not found or expired" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const quizData = quiz.quiz_data as any;

    // Build question map & grade
    let totalPoints = 0;
    let earnedPoints = 0;
    let correctCount = 0;
    let totalQuestions = 0;

    for (const section of quizData.sections || []) {
      for (const q of section.questions || []) {
        totalQuestions++;
        totalPoints += q.points || 1;
      }
    }

    const answerMap = new Map<string, unknown>();
    for (const a of answers) {
      answerMap.set(a.questionId, a.answer);
    }

    for (const section of quizData.sections || []) {
      for (const q of section.questions || []) {
        const userAnswer = answerMap.get(q.id);
        if (userAnswer !== undefined) {
          const result = gradeQuestion(q, userAnswer);
          earnedPoints += result.pointsEarned;
          if (result.isCorrect) correctCount++;
        }
      }
    }

    const scorePercent = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

    // Insert verified score (unique constraint on share_id + student_name prevents duplicates)
    const { error: insertError } = await supabase.from("leaderboard_entries").upsert(
      {
        share_id: shareId,
        student_name: name,
        score_percent: Math.max(0, Math.min(100, scorePercent)),
        earned_points: Math.max(0, earnedPoints),
        total_points: Math.max(0, totalPoints),
        correct_count: Math.max(0, Math.min(totalQuestions, correctCount)),
        total_questions: totalQuestions,
        time_spent_ms: timeSpentMs ? Math.max(0, Math.round(timeSpentMs)) : null,
      },
      { onConflict: "share_id,student_name" }
    );

    if (insertError) {
      console.error("Insert error:", insertError);
      return new Response(JSON.stringify({ error: "Failed to save score" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        scorePercent,
        earnedPoints,
        totalPoints,
        correctCount,
        totalQuestions,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Error:", err);
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
