// JsonQuizzz AI Specification — pasted into NotebookLM / ChatGPT / Gemini / Claude
// so an external LLM can produce valid quiz JSON for this platform.
//
// This file is the single source of truth for the "AI Quiz Kit" download.
// Keep it human-readable AND machine-friendly — LLMs read the whole thing verbatim.

export const JSONQUIZZZ_AI_SPEC = `# JsonQuizzz — AI Authoring Specification (v2, 2026-07)

You are generating quiz content for the JsonQuizzz learning platform
(https://www.jsonquizzz.site). You MUST follow this spec EXACTLY.
Output ONLY one valid JSON object inside one \`\`\`json fenced block.
Never add prose, comments, or trailing text outside that block.

Table of contents
  1.  Top-level quiz shape
  2.  Section shape + shared fields
  3.  Question types (19) — skeletons, examples, edge cases
  4.  Rich text: KaTeX math + fenced code + style shortcodes
  5.  The <<NL>> newline token (JSON-safe line breaks)
  6.  Embedded-in-lesson quizzes
  7.  Accessibility, tone & pedagogy checklist
  8.  Validation rules the platform enforces at runtime
  9.  Full worked example
  10. Common LLM mistakes to avoid

================================================================
1) TOP-LEVEL QUIZ SHAPE
================================================================
{
  "quizId":       "string-unique-id (kebab-case slug, <=64 chars)",
  "title":        "Shown as the quiz header",
  "description":  "Optional — appears under the title",
  "mode":         "practice" | "test",
  "timeLimit":    600,                     // optional, seconds, test mode
  "timer": {                               // optional advanced timer
    "enabled": true,
    "duration": 600,
    "warningAt": 60,
    "autoSubmit": true
  },
  "settings": {
    "showHints":         true,
    "showExplanations":  true,
    "instantFeedback":   true,             // reveal correct answer immediately
    "partialCredit":     false,            // grants % for partly-right answers
    "shuffleQuestions":  false,
    "shuffleOptions":    false,
    "adaptiveDifficulty":false,
    "confidenceTracking":false
  },
  "theme": {
    "darkMode":     true,
    "primaryColor": "#3b82f6",             // any valid CSS color
    "font":         "Inter"                // optional web-safe family
  },
  "sections": [ /* one or more sections, see §2 */ ]
}

Rules
- "quizId" MUST be unique per quiz (slug-safe: [a-z0-9-]).
- "mode": "practice" enables hints and immediate feedback; "test" hides them
  until submission and honours the timer.
- Omit any optional field you don't need — do NOT emit null.

================================================================
2) SECTION SHAPE + SHARED FIELDS
================================================================
Every section groups questions of the SAME "type".

{
  "type":        "<question type — see §3>",
  "title":       "Section title shown to the user",
  "description": "Optional section blurb",
  "questions":   [ /* array of question objects of that type */ ]
}

Every question MUST include:
  "id"          — unique per quiz (e.g. "q1", "sec2-q3")
  "type"        — MUST equal the parent section "type"
  "question"    — the prompt string (rich text allowed, see §4)
  "explanation" — shown after answer is revealed (rich text allowed)
  "points"      — positive integer

Optional on any question:
  "hint"        — extra help; only visible in practice mode
  "imageUrl"    — decorative image above the question
  "audioUrl"    — audio played next to the prompt
  "videoUrl"    — video embedded above the question
  "optionFeedback": { "OptionA": "Why A is wrong", "OptionC": "Why C is right" }

================================================================
3) SUPPORTED QUESTION TYPES (19) — SKELETONS + EXAMPLES
================================================================

------------------------------------------------------------
1) multiple_choice_single  — pick exactly ONE correct option
------------------------------------------------------------
{
  "id":"q1","type":"multiple_choice_single",
  "question":"Capital of France?",
  "options":["Berlin","Madrid","Paris","Rome"],
  "correctAnswer":"Paris",
  "explanation":"Paris has been the capital of France since 508 AD.",
  "points":1,
  "hint":"City of Light.",
  "optionFeedback":{
    "Berlin":"Berlin is the capital of Germany.",
    "Madrid":"Madrid is the capital of Spain.",
    "Rome":"Rome is the capital of Italy."
  }
}

------------------------------------------------------------
2) multiple_choice_multiple  — pick MULTIPLE correct options
------------------------------------------------------------
{
  "id":"q2","type":"multiple_choice_multiple",
  "question":"Select every prime number.",
  "options":["2","3","4","5","9"],
  "correctAnswers":["2","3","5"],
  "explanation":"4 = 2×2 and 9 = 3×3, so they are composite.",
  "points":3
}

------------------------------------------------------------
3) multiple_choice_image  — choose between IMAGES
------------------------------------------------------------
{
  "id":"q3","type":"multiple_choice_image",
  "question":"Which image shows a triangle?",
  "options":[
    {"id":"opt1","imageUrl":"https://placehold.co/300x200?text=Square","altText":"square"},
    {"id":"opt2","imageUrl":"https://placehold.co/300x200?text=Triangle","altText":"triangle"}
  ],
  "correctAnswer":"opt2",
  "explanation":"A triangle has three sides.","points":1
}

------------------------------------------------------------
4) true_false
------------------------------------------------------------
{"id":"q4","type":"true_false","question":"The sun is a star.","correctAnswer":true,"explanation":"The sun is a G-type main-sequence star.","points":1}

------------------------------------------------------------
5) numeric  — numeric answer with tolerance
------------------------------------------------------------
{"id":"q5","type":"numeric","question":"What is 7 × 8?","correctAnswer":56,"tolerance":0,"explanation":"7 × 8 = 56","points":1}
// tolerance>0 accepts values within ±tolerance of correctAnswer.

------------------------------------------------------------
6) short_answer  — text answer; multiple accepted spellings
------------------------------------------------------------
{"id":"q6","type":"short_answer","question":"Name the largest planet.","correctAnswers":["Jupiter","jupiter"],"caseSensitive":false,"explanation":"Jupiter is >2× the mass of every other planet combined.","points":1}

------------------------------------------------------------
7) matching  — match items in column A to options in column B
------------------------------------------------------------
{
  "id":"q7","type":"matching",
  "question":"Match the country to its capital.",
  "pairs":{"France":"Paris","Japan":"Tokyo","Egypt":"Cairo"},
  "explanation":"Capitals recap.","points":3
}

------------------------------------------------------------
8) fill_in_blank  — sentence with ___ blanks
------------------------------------------------------------
{
  "id":"q8","type":"fill_in_blank",
  "question":"Water boils at ___ °C and freezes at ___ °C.",
  "blanks":[
    {"correctAnswer":"100"},
    {"correctAnswer":"0","options":["0","32","-10"]}   // options → dropdown
  ],
  "explanation":"At standard pressure.","points":2
}

------------------------------------------------------------
9) word_bank  — fill blanks by dragging from a shared bank
------------------------------------------------------------
{
  "id":"q9","type":"word_bank",
  "question":"The ___ jumped over the ___ moon.",
  "blanks":[{"correctAnswer":"cow"},{"correctAnswer":"silver"}],
  "wordBank":["cow","silver","dog","golden"],
  "explanation":"Nursery rhyme.","points":2
}

------------------------------------------------------------
10) ordering  — put items in the correct sequence
------------------------------------------------------------
{
  "id":"q10","type":"ordering",
  "question":"Order the planets from the sun outward.",
  "items":["Earth","Venus","Mercury","Mars"],
  "correctOrder":["Mercury","Venus","Earth","Mars"],
  "explanation":"Inner planets by distance.","points":2
}
// Every string in "correctOrder" MUST appear in "items".

------------------------------------------------------------
11) error_identification  — find the wrong word in a sentence
------------------------------------------------------------
{
  "id":"q11","type":"error_identification",
  "question":"Click the incorrect word.",
  "sentence":"She don't like apples.",
  "errorWord":"don't",
  "correction":"doesn't",
  "options":["She","don't","like","apples"],
  "explanation":"Third-person singular requires \\"doesn't\\".","points":1
}

------------------------------------------------------------
12) reading_comprehension  — passage + sub-questions
------------------------------------------------------------
{
  "id":"q12","type":"reading_comprehension",
  "question":"Read the passage and answer:",
  "passage":"Long passage text here…",
  "subQuestions":[
    {"id":"q12a","question":"Main idea?","options":["A","B","C","D"],"correctAnswer":"B","points":1,"explanation":"…"}
  ],
  "explanation":"Comprehension recap.","points":3
}

------------------------------------------------------------
13) highlight_word  — click every word matching a criterion
------------------------------------------------------------
{
  "id":"q13","type":"highlight_word",
  "question":"Click every adjective.",
  "sentence":"The quick brown fox jumps over the lazy dog.",
  "words":["The","quick","brown","fox","jumps","over","the","lazy","dog"],
  "correctWords":["quick","brown","lazy"],
  "explanation":"Adjectives describe nouns.","points":3
}

------------------------------------------------------------
14) audio  — listen and answer
------------------------------------------------------------
{
  "id":"q14","type":"audio",
  "question":"What word do you hear?",
  "audioUrl":"https://example.com/clip.mp3",
  "options":["cat","bat","hat","mat"],
  "correctAnswer":"hat",
  "explanation":"…","points":1
}

------------------------------------------------------------
15) picture  — image + multiple choice
------------------------------------------------------------
{
  "id":"q15","type":"picture",
  "question":"What animal is shown?",
  "imageUrl":"https://placehold.co/400x300?text=Fox",
  "options":["Cat","Dog","Fox","Wolf"],
  "correctAnswer":"Fox",
  "explanation":"…","points":1
}

------------------------------------------------------------
16) video  — youtube/mp4 url + question
------------------------------------------------------------
{
  "id":"q16","type":"video",
  "question":"At 0:42 the speaker mentions which law?",
  "videoUrl":"https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "options":["Gravity","Friction","Inertia","Momentum"],
  "correctAnswer":"Inertia","explanation":"…","points":1
}

------------------------------------------------------------
17) crossword
------------------------------------------------------------
{
  "id":"q17","type":"crossword",
  "question":"Solve the crossword.",
  "gridSize":10,
  "clues":[
    {"id":"1a","clue":"Star at center of our system","answer":"SUN","direction":"across","startRow":0,"startCol":0},
    {"id":"2d","clue":"Frozen water","answer":"ICE","direction":"down","startRow":0,"startCol":2}
  ],
  "explanation":"…","points":5
}

------------------------------------------------------------
18) multi_part  — one stem, multiple linked sub-questions
------------------------------------------------------------
{
  "id":"q18","type":"multi_part",
  "question":"Consider $f(x) = 2x + 3$.",
  "subQuestions":[
    {"id":"a","question":"f(0)?","options":["0","3","2","5"],"correctAnswer":"3","points":1,"explanation":"…"},
    {"id":"b","question":"f(2)?","options":["4","5","7","9"],"correctAnswer":"7","points":1,"explanation":"…"}
  ],
  "explanation":"Linear function evaluation.","points":2
}

------------------------------------------------------------
19) graph_question  — plotted function(s) + question
------------------------------------------------------------
{
  "id":"q19","type":"graph_question",
  "question":"What is the y-intercept of the plotted line?",
  "graph":{"functions":["2*x + 3"],"xMin":-10,"xMax":10,"yMin":-10,"yMax":20,"showGrid":true,"showAxes":true},
  "options":["-3","0","2","3"],
  "correctAnswer":"3",
  "explanation":"At x=0, y = 2(0)+3 = 3.","points":1
}
// "functions" strings use function-plot syntax: use * for multiplication,
// ^ for power, and standard names: sin, cos, tan, log, ln, sqrt, abs, exp.

================================================================
4) RICH TEXT — MATH, CODE, AND STYLE SHORTCODES
================================================================
Any "question", "explanation", "passage", option string, hint, or
sub-question prompt supports the following rich-text features.

4a) KaTeX math
    Inline:  $a^2 + b^2 = c^2$
    Block:   $$\\int_0^1 x\\,dx = \\tfrac{1}{2}$$

4b) Fenced code blocks (with syntax highlighting + line numbers)
    Triple backticks + language tag:
      \`\`\`python
      def hello():
          print("hi")
      \`\`\`
    Supported languages include: python, javascript, typescript, java,
    kotlin, swift, c, cpp, csharp, go, rust, ruby, php, sql, bash, html,
    css, json, yaml, xml. Unknown languages fall back to plain text.

    Special "output" languages render as a green terminal panel:
      \`\`\`output ... \`\`\`     \`\`\`console ... \`\`\`     \`\`\`stdout ... \`\`\`

    Inline code uses single backticks:  the variable \\\`total\\\`.

4c) Style shortcodes (BBCode-like — safe, sanitized on render)
    Wrap any text with these tags to control appearance. They work in
    every rich-text field, including options and drag-and-drop items.

    Text style:
      [b]bold[/b]                  [i]italic[/i]
      [u]underline[/u]             [s]strikethrough[/s]
      [mark]highlight[/mark]       [spoiler]hidden[/spoiler]
      [sup]²[/sup]  [sub]₂[/sub]
      [small]smaller[/small]       [big]larger[/big]
      [kbd]Ctrl+C[/kbd]            [quote]cited text[/quote]
      [br]                         ← forced line break

    With arguments:
      [color=#e11d48]red text[/color]         [color=blue]…[/color]
      [bg=#fef08a]yellow highlight[/bg]
      [size=24]bigger[/size]                  ← 8-96 px
      [font=Georgia]serif line[/font]         ← safelisted families only
      [align=center]centered block[/align]    ← left|center|right|justify

    Nesting works:
      [color=#0ea5e9][b]blue bold[/b][/color]

    Values are validated. Invalid colors/sizes/fonts are dropped silently
    (the inner text still renders). Never wrap style tags around JSON
    structural characters — only around plain content.

================================================================
5) THE <<NL>> NEWLINE TOKEN
================================================================
JSON string values cannot contain real line breaks. Inside code blocks
(or anywhere multi-line text is desired) use the literal token \`<<NL>>\`.
The renderer converts every occurrence to a real newline.

Example:
  "question": "Fix this Kotlin function:\\n\\n\`\`\`kotlin<<NL>>fun add(a: Int, b: Int): Int {<<NL>>    return a - b<<NL>>}<<NL>>\`\`\`"

Rules
- Prefer <<NL>> over \\n inside fenced code blocks — it survives round-trips
  through most editors, spreadsheets, and copy/paste tooling.
- Never use <<NL>> to fake list bullets; write actual markdown or use [br].

================================================================
6) EMBEDDED-IN-LESSON QUIZZES
================================================================
When a quiz is meant to embed inside a lesson:
  • set "quizId": "lesson-<slug>-quiz"
  • use "mode":"practice"
  • aim for 3-8 questions
  • prefer mixed easy question types (MCQ, true/false, short answer)

================================================================
7) ACCESSIBILITY, TONE & PEDAGOGY CHECKLIST
================================================================
✓ Write questions at the target reading level; avoid jargon unless taught.
✓ Explanations should teach, not just state the correct answer.
✓ Always provide "altText" for image options.
✓ Never rely on colour alone to convey meaning.
✓ Prefer one clear idea per question; split multi-step questions with multi_part.
✓ Keep options mutually exclusive and roughly the same length.
✓ Include at least one distractor tied to a common misconception.
✓ For code questions, keep snippets under ~25 lines when possible.

================================================================
8) VALIDATION RULES ENFORCED AT RUNTIME
================================================================
The importer will REJECT quizzes that break any of these:
1. Output must be ONE JSON object inside ONE \`\`\`json fenced block.
2. Every question requires: id, type, question, explanation, points (int >= 1).
3. Question "type" MUST equal parent section "type".
4. correctAnswer / correctAnswers strings MUST exactly match an option
   string (case + punctuation) — verify before returning.
5. Only the 19 types listed in §3 are supported. Never invent new ones.
6. "options" and "correctAnswers" arrays must not contain duplicates.
7. For ordering: every "correctOrder" entry must exist in "items".
8. For crossword: every clue.answer letter must fit inside gridSize.
9. Image / audio / video URLs must be public HTTPS. Use
   https://placehold.co/… for placeholders.
10. All string fields are UTF-8; do NOT use smart-quote replacements
    inside JSON structural syntax.

================================================================
9) FULL WORKED EXAMPLE
================================================================
\`\`\`json
{
  "quizId":"world-basics-1",
  "title":"World Basics — Quick Warm-up",
  "mode":"practice",
  "settings":{"showExplanations":true,"instantFeedback":true},
  "theme":{"darkMode":true,"primaryColor":"#0ea5e9"},
  "sections":[
    {
      "type":"multiple_choice_single",
      "title":"Geography",
      "questions":[
        {
          "id":"q1","type":"multiple_choice_single",
          "question":"Capital of [b]Japan[/b]?",
          "options":["Seoul","Tokyo","Beijing","Bangkok"],
          "correctAnswer":"Tokyo",
          "explanation":"Tokyo has been Japan's capital since 1868.",
          "points":1
        }
      ]
    },
    {
      "type":"multi_part",
      "title":"Algebra",
      "questions":[
        {
          "id":"q2","type":"multi_part",
          "question":"Consider $f(x)=2x+3$.",
          "subQuestions":[
            {"id":"a","question":"f(0)?","options":["0","3","2","5"],"correctAnswer":"3","points":1,"explanation":"2·0+3=3"},
            {"id":"b","question":"f(2)?","options":["4","5","7","9"],"correctAnswer":"7","points":1,"explanation":"2·2+3=7"}
          ],
          "explanation":"Linear evaluation.","points":2
        }
      ]
    }
  ]
}
\`\`\`

================================================================
10) COMMON MISTAKES TO AVOID
================================================================
✗ Adding prose before/after the JSON block.
✗ Wrapping JSON in \`\`\`js or \`\`\`javascript instead of \`\`\`json.
✗ Using "correctAnswer" that differs from any "option" by whitespace/case.
✗ Emitting real newlines inside JSON strings (use <<NL>> or \\n).
✗ Mixing question types inside a single section.
✗ Forgetting "explanation" (it is REQUIRED — write one sentence at minimum).
✗ Inventing new question types (only the 19 in §3 are supported).
✗ Using markdown headings (\`# H1\`) inside string values.
✗ Wrapping [b]/[color]/… shortcodes around JSON commas, keys, or braces.
`;

// ---------------------------------------------------------------------------
// Easy "human" prompt — used AFTER the spec has been uploaded to an LLM.
// ---------------------------------------------------------------------------

export interface EasyPromptArgs {
  topic: string;
  audience: string;
  count: number;
  difficulty: string;
  language: string;
  types: string[];
  mode: "practice" | "test";
  withMath: boolean;
  withExplanations: boolean;
  extra?: string;
}

export function buildEasyPrompt(a: EasyPromptArgs): string {
  const types = a.types.length ? a.types.join(", ") : "any appropriate types";
  return `Hi! Please make me a JsonQuizzz quiz using the spec I already gave you.

Topic: ${a.topic || "<topic>"}
For: ${a.audience}
Language: ${a.language}
Difficulty: ${a.difficulty}
Number of questions: ${a.count}
Mode: ${a.mode}
Question types to use: ${types}
${a.withMath ? "Use KaTeX math ($...$ inline, $$...$$ block) where helpful." : "No math notation needed."}
${a.withExplanations ? "Write a short, friendly explanation for every question." : "Keep explanations to one sentence."}
Use style shortcodes such as [b], [i], [color=#hex], [mark], [kbd] to make key ideas visually clear where useful.
${a.extra ? `Extra notes: ${a.extra}` : ""}

Reminder: Output ONLY one JSON object inside a single \`\`\`json fenced block, following the spec EXACTLY. Every question must have id, type, question, explanation, points. quizId should be short and slug-like.`;
}

// ---------------------------------------------------------------------------
// Bonus: minimal valid skeleton the user can copy as a starting point.
// ---------------------------------------------------------------------------

export const STARTER_QUIZ_JSON = `{
  "quizId": "my-quiz",
  "title": "My quiz",
  "mode": "practice",
  "settings": { "showExplanations": true, "instantFeedback": true },
  "sections": [
    {
      "type": "multiple_choice_single",
      "title": "Section 1",
      "questions": [
        {
          "id": "q1",
          "type": "multiple_choice_single",
          "question": "Replace me with your [b]question[/b].",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctAnswer": "Option A",
          "explanation": "Why Option A is correct.",
          "points": 1
        }
      ]
    }
  ]
}
`;
