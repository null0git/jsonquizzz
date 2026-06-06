import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ChevronLeft, ChevronRight, CheckCircle2, BookOpen } from "lucide-react";
import { SafeLessonRenderer } from "@/components/learn/SafeLessonRenderer";
import {
  getCourseProgress, getProgressPercent, markLessonComplete,
  saveQuizScore, setLastLesson,
} from "@/lib/course-progress";
import { QuizProvider, useQuiz } from "@/context/QuizContext";
import { QuizPlayer } from "@/components/quiz/QuizPlayer";

function normalizeQuiz(raw: any): any | null {
  if (!raw || typeof raw !== "object") return null;
  const sections = Array.isArray(raw.sections) ? raw.sections : [];
  return {
    quizId: raw.quizId || `embedded-${Date.now()}`,
    title: raw.title || "Practice quiz",
    mode: raw.mode === "test" ? "test" : "practice",
    timer: raw.timer,
    theme: raw.theme,
    settings: raw.settings,
    ...raw,
    sections: sections.map((s: any) => ({
      ...s,
      type: s?.type,
      title: s?.title || "Questions",
      questions: Array.isArray(s?.questions)
        ? s.questions.map((q: any, i: number) => ({
            id: q?.id || `${s?.type || "q"}-${i}`,
            points: typeof q?.points === "number" ? q.points : 1,
            explanation: q?.explanation || "",
            ...q,
            // Ensure each question has a type (fall back to section.type)
            type: q?.type || s?.type,
          }))
        : [],
    })),
  };
}

function EmbeddedQuiz({
  quiz, courseId, lessonId,
}: { quiz: any; courseId: string; lessonId: string }) {
  const { loadQuiz, isQuizComplete, getQuizResults } = useQuiz();
  useEffect(() => {
    const normalized = normalizeQuiz(quiz);
    if (normalized) loadQuiz(normalized);
  }, [quiz, loadQuiz]);
  useEffect(() => {
    if (!isQuizComplete) return;
    try {
      const r = getQuizResults();
      if (!r) return;
      const total = r.sections.reduce((s: number, sec: any) => s + sec.totalPoints, 0);
      const earned = r.sections.reduce((s: number, sec: any) => s + sec.earnedPoints, 0);
      saveQuizScore(courseId, lessonId, earned, total);
    } catch (e) { console.error(e); }
  }, [isQuizComplete, courseId, lessonId, getQuizResults]);
  return <QuizPlayer />;
}

interface Course { id: string; slug: string; title: string; }
interface Module { id: string; course_id: string; title: string; sort_order: number; }
interface Lesson {
  id: string; module_id: string; title: string; description: string | null;
  content: string; content_type: string; video_url: string | null;
  duration_minutes: number; sort_order: number; embedded_quiz: any;
}

function getYoutubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,15})/);
  return m ? m[1] : null;
}


export default function LessonView() {
  const { slug, lessonId } = useParams<{ slug: string; lessonId: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [progressVer, setProgressVer] = useState(0);

  useEffect(() => {
    (async () => {
      if (!slug) return;
      try {
        const { data: c } = await supabase
          .from("courses").select("id, slug, title").eq("slug", slug).eq("status", "published").maybeSingle();
        if (!c) { setLoading(false); return; }
        setCourse(c as any);
        const { data: mods } = await supabase
          .from("course_modules").select("*").eq("course_id", c.id).order("sort_order");
        const modList = (mods || []) as any as Module[];
        setModules(modList);
        if (modList.length) {
          const { data: ls } = await supabase
            .from("lessons").select("*")
            .in("module_id", modList.map((m) => m.id))
            .order("sort_order");
          setLessons((ls || []) as any as Lesson[]);
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, [slug]);

  // Order lessons by module sort then lesson sort
  const orderedLessons = useMemo(() => {
    const byMod = new Map(modules.map((m, i) => [m.id, i]));
    return [...lessons].sort((a, b) => {
      const ma = byMod.get(a.module_id) ?? 0;
      const mb = byMod.get(b.module_id) ?? 0;
      return ma - mb || a.sort_order - b.sort_order;
    });
  }, [lessons, modules]);

  const current = orderedLessons.find((l) => l.id === lessonId) || null;
  const idx = current ? orderedLessons.findIndex((l) => l.id === current.id) : -1;
  const prev = idx > 0 ? orderedLessons[idx - 1] : null;
  const next = idx >= 0 && idx < orderedLessons.length - 1 ? orderedLessons[idx + 1] : null;

  useEffect(() => {
    if (course && current) setLastLesson(course.id, current.id);
  }, [course, current]);

  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Loading lesson…</div>;
  }
  if (!course || !current) {
    return (
      <div className="min-h-screen bg-background max-w-3xl mx-auto px-4 py-6">
        <Button asChild variant="ghost" size="sm" className="mb-4">
          <Link to="/learn"><ArrowLeft className="h-4 w-4 mr-1" /> Back to Learn</Link>
        </Button>
        <Card><CardContent className="py-12 text-center text-muted-foreground">Lesson not found.</CardContent></Card>
      </div>
    );
  }

  void progressVer;
  const progress = getCourseProgress(course.id);
  const pct = getProgressPercent(course.id, orderedLessons.length);
  const done = progress.completedLessons.includes(current.id);
  const score = progress.quizScores[current.id];

  const ytId = current.video_url ? getYoutubeId(current.video_url) : null;

  const markDone = () => {
    markLessonComplete(course.id, current.id);
    setProgressVer((v) => v + 1);
  };

  const continueNext = () => {
    if (!done) markLessonComplete(course.id, current.id);
    if (next) navigate(`/learn/${course.slug}/lesson/${next.id}`);
    else navigate(`/learn/${course.slug}`);
  };

  return (
    <>
      <SEO title={`${current.title} — ${course.title}`}
        description={current.description || current.title}
        canonicalUrl={`/learn/${course.slug}/lesson/${current.id}`} />
      <div className="min-h-screen bg-background">
        {/* Sticky header */}
        <div className="border-b bg-background/80 backdrop-blur sticky top-0 z-20">
          <div className="max-w-5xl mx-auto px-3 sm:px-4 py-2 flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to={`/learn/${course.slug}`}><ArrowLeft className="h-4 w-4 sm:mr-1" /><span className="hidden sm:inline">Course</span></Link>
            </Button>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-muted-foreground truncate">{course.title}</div>
              <div className="text-sm font-semibold truncate">{current.title}</div>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground w-32">
              <Progress value={pct} className="h-2" />
              <span className="font-medium">{pct}%</span>
            </div>
          </div>
          <div className="sm:hidden px-3 pb-2">
            <Progress value={pct} className="h-1.5" />
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-3 sm:px-4 py-6 space-y-6">
          {ytId && (
            <div className="aspect-video rounded-lg overflow-hidden border bg-muted">
              <iframe className="w-full h-full" src={`https://www.youtube.com/embed/${ytId}`}
                title={current.title} loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen />
            </div>
          )}
          {!ytId && current.video_url && (
            <video controls className="w-full rounded-lg border bg-black" src={current.video_url} />
          )}

          {current.description && <p className="text-muted-foreground">{current.description}</p>}

          <SafeLessonRenderer content={current.content || ""} contentType={current.content_type as any} />

          {/* Embedded quiz */}
          {current.embedded_quiz && typeof current.embedded_quiz === "object" && (
            <Card className="border-primary/40">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <BookOpen className="h-4 w-4" /> Practice quiz
                </CardTitle>
              </CardHeader>
              <CardContent>
                {score && (
                  <div className="mb-4 p-3 rounded-md bg-muted text-sm">
                    Last attempt: <strong>{score.score}</strong> / {score.total}
                  </div>
                )}
                <QuizProvider>
                  <EmbeddedQuiz quiz={current.embedded_quiz} courseId={course.id} lessonId={current.id} />
                </QuizProvider>
              </CardContent>
            </Card>
          )}

          {/* Bottom navigation */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-6 border-t">
            <div>
              {prev ? (
                <Button asChild variant="outline">
                  <Link to={`/learn/${course.slug}/lesson/${prev.id}`}>
                    <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                  </Link>
                </Button>
              ) : <div />}
            </div>
            <div className="flex gap-2">
              <Button variant={done ? "secondary" : "outline"} onClick={markDone}>
                <CheckCircle2 className="h-4 w-4 mr-1" />
                {done ? "Completed" : "Mark complete"}
              </Button>
              <Button onClick={continueNext}>
                {next ? "Next lesson" : "Finish"}
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
