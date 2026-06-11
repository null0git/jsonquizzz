// JsonQuizzz AI Specification — pasted into NotebookLM / ChatGPT / Gemini / Claude
// so an external LLM can produce valid quiz JSON for this platform.

export const JSONQUIZZZ_AI_SPEC = `# JsonQuizzz — AI Authoring Specification (v1)

You are generating quiz JSON for the JsonQuizzz learning platform.
You MUST follow this spec EXACTLY. Output ONLY valid JSON inside one \`\`\`json fenced block, no commentary.

================================================================
TOP-LEVEL QUIZ SHAPE
================================================================
{
  "quizId": "string-unique-id",
  "title": "Quiz title",
  "description": "Optional short description",
  "mode": "practice" | "test",
  "timeLimit": 600,                  // optional seconds (test mode)
  "settings": {
    "showHints": true,
    "showExplanations": true,
    "instantFeedback": true,
    "partialCredit": false,
    "shuffleQuestions": false,
    "shuffleOptions": false
  },
  "theme": { "darkMode": true, "primaryColor": "#3b82f6" },
  "sections": [ /* one or more sections, see below */ ]
}

================================================================
SECTION SHAPE
================================================================
Every section groups questions of (typically) the same type.
{
  "type": "<question type — see list below>",
  "title": "Section title shown to the user",
  "description": "Optional section blurb",
  "questions": [ /* array of question objects of that type */ ]
}

Every question MUST include: "id", "type", "question", "explanation", "points".
"type" on the question MUST match the section "type".
"points" is a positive integer.
"explanation" is shown after the answer is revealed — keep it short and useful.

================================================================
SUPPORTED QUESTION TYPES (19) — JSON SKELETONS + EXAMPLES
================================================================

------------------------------------------------------------
1) multiple_choice_single  — pick exactly ONE correct option
------------------------------------------------------------
SKELETON:
{
  "id": "q1",
  "type": "multiple_choice_single",
  "question": "...",
  "options": ["A", "B", "C", "D"],
  "correctAnswer": "B",
  "explanation": "...",
  "points": 1,
  "hint": "optional",
  "optionFeedback": { "A": "why A is wrong", "B": "why B is right" }
}
EXAMPLE:
{ "id":"q1","type":"multiple_choice_single","question":"Capital of France?","options":["Berlin","Madrid","Paris","Rome"],"correctAnswer":"Paris","explanation":"Paris is the capital and largest city of France.","points":1 }

------------------------------------------------------------
2) multiple_choice_multiple  — pick MULTIPLE correct options
------------------------------------------------------------
SKELETON:
{
  "id":"q2","type":"multiple_choice_multiple",
  "question":"...","options":["A","B","C","D"],
  "correctAnswers":["A","C"],
  "explanation":"...","points":2
}

------------------------------------------------------------
3) multiple_choice_image  — choose between IMAGES
------------------------------------------------------------
SKELETON:
{
  "id":"q3","type":"multiple_choice_image",
  "question":"Which image shows a triangle?",
  "options":[
    { "id":"opt1","imageUrl":"https://...","altText":"square" },
    { "id":"opt2","imageUrl":"https://...","altText":"triangle" }
  ],
  "correctAnswer":"opt2",
  "explanation":"...","points":1
}

------------------------------------------------------------
4) true_false
------------------------------------------------------------
{ "id":"q4","type":"true_false","question":"The sun is a star.","correctAnswer":true,"explanation":"...","points":1 }

------------------------------------------------------------
5) numeric  — numeric answer with tolerance
------------------------------------------------------------
{ "id":"q5","type":"numeric","question":"What is 7 * 8?","correctAnswer":56,"tolerance":0,"explanation":"...","points":1 }

------------------------------------------------------------
6) short_answer  — text answer; multiple accepted spellings
------------------------------------------------------------
{ "id":"q6","type":"short_answer","question":"Name the largest planet.","correctAnswers":["Jupiter","jupiter"],"caseSensitive":false,"explanation":"...","points":1 }

------------------------------------------------------------
7) matching  — match items in column A to options in column B
------------------------------------------------------------
{
  "id":"q7","type":"matching",
  "question":"Match the country to its capital.",
  "pairs":{ "France":"Paris", "Japan":"Tokyo", "Egypt":"Cairo" },
  "explanation":"...","points":3
}

------------------------------------------------------------
8) fill_in_blank  — sentence with ___ blanks, each blank has its own answer
------------------------------------------------------------
{
  "id":"q8","type":"fill_in_blank",
  "question":"Water boils at ___ degrees Celsius and freezes at ___.",
  "blanks":[
    { "correctAnswer":"100" },
    { "correctAnswer":"0","options":["0","32","-10"] }   // options optional → renders as dropdown
  ],
  "explanation":"...","points":2
}

------------------------------------------------------------
9) word_bank  — fill blanks by dragging from a shared word bank
------------------------------------------------------------
{
  "id":"q9","type":"word_bank",
  "question":"The ___ jumped over the ___ moon.",
  "blanks":[ { "correctAnswer":"cow" }, { "correctAnswer":"silver" } ],
  "wordBank":["cow","silver","dog","golden"],
  "explanation":"...","points":2
}

------------------------------------------------------------
10) ordering  — put items in the correct sequence
------------------------------------------------------------
{
  "id":"q10","type":"ordering",
  "question":"Order the planets from the sun outward.",
  "items":["Earth","Venus","Mercury","Mars"],
  "correctOrder":["Mercury","Venus","Earth","Mars"],
  "explanation":"...","points":2
}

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
  "explanation":"Third-person singular requires 'doesn't'.","points":1
}

------------------------------------------------------------
12) reading_comprehension  — passage + sub-questions
------------------------------------------------------------
{
  "id":"q12","type":"reading_comprehension",
  "question":"Read the passage and answer:",
  "passage":"Long passage text here...",
  "subQuestions":[
    { "id":"q12a","question":"What is the main idea?","options":["A","B","C","D"],"correctAnswer":"B","points":1,"explanation":"..." }
  ],
  "explanation":"...","points":3
}

------------------------------------------------------------
13) highlight_word  — choose word(s) that match a criterion
------------------------------------------------------------
{
  "id":"q13","type":"highlight_word",
  "question":"Click every adjective.",
  "sentence":"The quick brown fox jumps over the lazy dog.",
  "words":["The","quick","brown","fox","jumps","over","the","lazy","dog"],
  "correctWords":["quick","brown","lazy"],
  "explanation":"...","points":3
}

------------------------------------------------------------
14) audio  — listen and answer
------------------------------------------------------------
{
  "id":"q14","type":"audio",
  "question":"What word do you hear?",
  "audioUrl":"https://.../clip.mp3",
  "options":["cat","bat","hat","mat"],
  "correctAnswer":"hat",
  "explanation":"...","points":1
}

------------------------------------------------------------
15) picture  — image + multiple choice
------------------------------------------------------------
{
  "id":"q15","type":"picture",
  "question":"What animal is shown?",
  "imageUrl":"https://.../animal.jpg",
  "options":["Cat","Dog","Fox","Wolf"],
  "correctAnswer":"Fox",
  "explanation":"...","points":1
}

------------------------------------------------------------
16) video  — youtube/mp4 url + question
------------------------------------------------------------
{
  "id":"q16","type":"video",
  "question":"At 0:42, what does the speaker reference?",
  "videoUrl":"https://www.youtube.com/watch?v=...",
  "options":["Gravity","Friction","Inertia","Momentum"],
  "correctAnswer":"Inertia",
  "explanation":"...","points":1
}

------------------------------------------------------------
17) crossword
------------------------------------------------------------
{
  "id":"q17","type":"crossword",
  "question":"Solve the crossword.",
  "gridSize":10,
  "clues":[
    { "id":"1a","clue":"Star at center of our system","answer":"SUN","direction":"across","startRow":0,"startCol":0 },
    { "id":"2d","clue":"Frozen water","answer":"ICE","direction":"down","startRow":0,"startCol":2 }
  ],
  "explanation":"...","points":5
}

------------------------------------------------------------
18) multi_part  — one stem, multiple linked sub-questions
------------------------------------------------------------
{
  "id":"q18","type":"multi_part",
  "question":"Consider the function f(x) = 2x + 3.",
  "subQuestions":[
    { "id":"a","question":"f(0)?","options":["0","3","2","5"],"correctAnswer":"3","points":1,"explanation":"..." },
    { "id":"b","question":"f(2)?","options":["4","5","7","9"],"correctAnswer":"7","points":1,"explanation":"..." }
  ],
  "explanation":"...","points":2
}

------------------------------------------------------------
19) graph_question  — plotted function(s) + question
------------------------------------------------------------
{
  "id":"q19","type":"graph_question",
  "question":"What is the y-intercept of the plotted line?",
  "graph": {
    "functions":["2*x + 3"],
    "xMin":-10,"xMax":10,"yMin":-10,"yMax":20
  },
  "options":["-3","0","2","3"],
  "correctAnswer":"3",
  "explanation":"...","points":1
}

================================================================
MATH RENDERING
================================================================
Use KaTeX. Inline: $a^2 + b^2 = c^2$. Block: $$\\int_0^1 x\\,dx$$.
You may embed math inside any "question", "explanation", "passage", or option string.

================================================================
EMBEDDED-IN-LESSON QUIZ
================================================================
When a quiz is meant to embed inside a lesson, set "quizId": "lesson-<slug>-quiz", keep "mode":"practice", and aim for 3-8 questions.

================================================================
HARD RULES (DO NOT BREAK)
================================================================
1. Output ONLY one JSON object in a single \`\`\`json block. No prose outside it.
2. Every question MUST have id, type, question, explanation, points.
3. The "type" of every question MUST equal the parent section "type".
4. correctAnswer / correctAnswers values MUST exactly match one of the "options" strings (case + punctuation).
5. Never invent new question types. Only the 19 above are supported.
6. Never use markdown bullets inside JSON string values unless you intend them to render as plain text.
7. Image / audio / video URLs must be real public HTTPS links, or use https://placehold.co/... for placeholders.
8. Keep "explanation" educational — it is shown to the learner.

================================================================
MINIMAL VALID EXAMPLE
================================================================
\`\`\`json
{
  "quizId":"demo-1",
  "title":"Demo quiz",
  "mode":"practice",
  "sections":[
    {
      "type":"multiple_choice_single",
      "title":"Geography",
      "questions":[
        { "id":"q1","type":"multiple_choice_single","question":"Capital of Japan?","options":["Seoul","Tokyo","Beijing","Bangkok"],"correctAnswer":"Tokyo","explanation":"Tokyo is the capital of Japan.","points":1 }
      ]
    }
  ]
}
\`\`\`
`;

// ---------------------------------------------------------------------------
// Easy "human" prompt — short, friendly, used AFTER the spec has been uploaded.
// ---------------------------------------------------------------------------

export interface EasyPromptArgs {
  topic: string;
  audience: string;
  count: number;
  difficulty: string;
  language: string;
  types: string[];           // e.g. ["multiple_choice_single", "true_false"]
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
          "question": "Replace me with your question.",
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
