import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Sparkles } from "lucide-react";
import { toast } from "sonner";

type Target = "course" | "module" | "lesson";
type Format = "markdown" | "html" | "html_full" | "text" | "match_input";

const TARGET_LABEL: Record<Target, string> = {
  course: "Full course (modules + lessons)",
  module: "Single module (with lessons)",
  lesson: "Single lesson",
};

const FORMAT_INSTRUCTION: Record<Format, string> = {
  markdown:
    "Output ALL lesson content in clean GitHub-flavored Markdown. Use headings, lists, tables, fenced code blocks, and $...$ / $$...$$ for math. Do NOT wrap the response in extra code fences.",
  html:
    "Output ALL lesson content as semantic HTML (no <html>/<head>/<body> wrapper). You may use <h1>-<h4>, <p>, <ul>, <ol>, <table>, <pre><code>, <img>, <blockquote>, <strong>, <em>.",
  html_full:
    "Output ALL lesson content as a complete standalone HTML document (<!doctype html>…) including <style> and optional <script> for interactivity. Keep it self-contained — no external CSS/JS files.",
  text:
    "Output ALL lesson content as plain text only — no Markdown, no HTML, no special formatting.",
  match_input:
    "Detect the format of any reference material in the input and MATCH it exactly: if the input is Markdown produce Markdown, if it is HTML produce HTML, if it is plain text produce plain text, if it is a link list produce links. Never mix formats within one lesson.",
};

interface Toggles {
  includeObjectives: boolean;
  includeKeyTerms: boolean;
  includeExamples: boolean;
  includeRealWorld: boolean;
  includeImages: boolean;
  includeMath: boolean;
  includeCode: boolean;
  includeTables: boolean;
  includeYoutube: boolean;
  inlineQuestions: boolean;
  endOfLessonQuiz: boolean;
  finalCourseQuiz: boolean;
  fileLinks: boolean;
  bloomsTaxonomy: boolean;
  difficultyTags: boolean;
  prerequisites: boolean;
  summary: boolean;
  estimatedTime: boolean;
}

const DEFAULT_TOGGLES: Toggles = {
  includeObjectives: true,
  includeKeyTerms: true,
  includeExamples: true,
  includeRealWorld: true,
  includeImages: false,
  includeMath: false,
  includeCode: false,
  includeTables: true,
  includeYoutube: false,
  inlineQuestions: true,
  endOfLessonQuiz: true,
  finalCourseQuiz: true,
  fileLinks: false,
  bloomsTaxonomy: true,
  difficultyTags: true,
  prerequisites: true,
  summary: true,
  estimatedTime: true,
};

const TOGGLE_LABELS: Record<keyof Toggles, string> = {
  includeObjectives: "Learning objectives per lesson",
  includeKeyTerms: "Key terms / vocabulary",
  includeExamples: "Worked examples",
  includeRealWorld: "Real-world applications",
  includeImages: "Image suggestions / alt text",
  includeMath: "Math expressions (KaTeX $…$ / $$…$$)",
  includeCode: "Code blocks",
  includeTables: "Comparison tables",
  includeYoutube: "Suggested YouTube videos (with links)",
  inlineQuestions: 'Inline practice questions using [[question …]] shortcode',
  endOfLessonQuiz: "End-of-lesson embedded quiz (JsonQuizzz JSON)",
  finalCourseQuiz: "Final course-wide quiz (JsonQuizzz JSON)",
  fileLinks: 'Downloadable resources using [[file …]] shortcode',
  bloomsTaxonomy: "Tag each question with Bloom's level",
  difficultyTags: "Difficulty per module/lesson",
  prerequisites: "Prerequisites section",
  summary: "Per-lesson TL;DR summary",
  estimatedTime: "Estimated duration per lesson",
};

export default function AdminPromptGenerator() {
  const [target, setTarget] = useState<Target>("course");
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("high school students");
  const [tone, setTone] = useState("clear, friendly, encouraging");
  const [language, setLanguage] = useState("English");
  const [difficulty, setDifficulty] = useState("beginner");
  const [moduleCount, setModuleCount] = useState(5);
  const [lessonsPerModule, setLessonsPerModule] = useState(4);
  const [questionsPerQuiz, setQuestionsPerQuiz] = useState(5);
  const [extraInstructions, setExtraInstructions] = useState("");
  const [referenceInput, setReferenceInput] = useState("");
  const [format, setFormat] = useState<Format>("markdown");
  const [toggles, setToggles] = useState<Toggles>(DEFAULT_TOGGLES);

  const setT = (k: keyof Toggles, v: boolean) => setToggles((s) => ({ ...s, [k]: v }));

  const prompt = useMemo(() => buildPrompt({
    target, topic, audience, tone, language, difficulty,
    moduleCount, lessonsPerModule, questionsPerQuiz,
    extraInstructions, referenceInput, format, toggles,
  }), [target, topic, audience, tone, language, difficulty, moduleCount, lessonsPerModule, questionsPerQuiz, extraInstructions, referenceInput, format, toggles]);

  const copy = async () => {
    await navigator.clipboard.writeText(prompt);
    toast.success("Prompt copied to clipboard");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-primary" />
        <h1 className="text-xl sm:text-2xl font-semibold">Course / lesson prompt generator</h1>
      </div>
      <p className="text-sm text-muted-foreground">
        Configure what you want the AI to produce, copy the prompt, and paste it into any LLM (ChatGPT, Gemini, Claude, NotebookLM…).
        The output will follow the format you choose so it can be pasted directly into the lesson editor.
      </p>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">What to generate</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label>Target</Label>
                <Select value={target} onValueChange={(v) => setTarget(v as Target)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(["course", "module", "lesson"] as Target[]).map((t) => (
                      <SelectItem key={t} value={t}>{TARGET_LABEL[t]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Topic / subject</Label>
                <Input placeholder="e.g. Photosynthesis for grade 9 biology"
                  value={topic} onChange={(e) => setTopic(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Audience</Label>
                  <Input value={audience} onChange={(e) => setAudience(e.target.value)} />
                </div>
                <div>
                  <Label>Tone</Label>
                  <Input value={tone} onChange={(e) => setTone(e.target.value)} />
                </div>
                <div>
                  <Label>Language</Label>
                  <Input value={language} onChange={(e) => setLanguage(e.target.value)} />
                </div>
                <div>
                  <Label>Difficulty</Label>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {target !== "lesson" && (
                <div className="grid grid-cols-2 gap-3">
                  {target === "course" && (
                    <div>
                      <Label># of modules</Label>
                      <Input type="number" min={1} max={20} value={moduleCount}
                        onChange={(e) => setModuleCount(parseInt(e.target.value || "1", 10))} />
                    </div>
                  )}
                  <div>
                    <Label>Lessons per module</Label>
                    <Input type="number" min={1} max={20} value={lessonsPerModule}
                      onChange={(e) => setLessonsPerModule(parseInt(e.target.value || "1", 10))} />
                  </div>
                </div>
              )}
              <div>
                <Label>Questions per quiz</Label>
                <Input type="number" min={1} max={50} value={questionsPerQuiz}
                  onChange={(e) => setQuestionsPerQuiz(parseInt(e.target.value || "1", 10))} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Output format</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Select value={format} onValueChange={(v) => setFormat(v as Format)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="markdown">Markdown</SelectItem>
                  <SelectItem value="html">HTML (sanitized)</SelectItem>
                  <SelectItem value="html_full">Full HTML document (CSS + JS)</SelectItem>
                  <SelectItem value="text">Plain text</SelectItem>
                  <SelectItem value="match_input">Match the format of my reference input</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">{FORMAT_INSTRUCTION[format]}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Reference material (optional)</CardTitle></CardHeader>
            <CardContent>
              <Textarea rows={6} placeholder="Paste source notes, syllabus, transcript, links, or examples…"
                value={referenceInput} onChange={(e) => setReferenceInput(e.target.value)} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Extra instructions</CardTitle></CardHeader>
            <CardContent>
              <Textarea rows={3} placeholder="Anything else the AI should know or avoid…"
                value={extraInstructions} onChange={(e) => setExtraInstructions(e.target.value)} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Include in output</CardTitle></CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-2">
              {(Object.keys(TOGGLE_LABELS) as (keyof Toggles)[]).map((k) => (
                <label key={k} className="flex items-center gap-2 text-sm cursor-pointer p-2 rounded hover:bg-muted">
                  <Switch checked={toggles[k]} onCheckedChange={(v) => setT(k, v)} />
                  <span>{TOGGLE_LABELS[k]}</span>
                </label>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base">Generated prompt</CardTitle>
              <Button size="sm" onClick={copy}><Copy className="h-4 w-4 mr-1" /> Copy</Button>
            </CardHeader>
            <CardContent>
              <Textarea readOnly value={prompt} rows={20} className="font-mono text-xs" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

interface BuildArgs {
  target: Target;
  topic: string;
  audience: string;
  tone: string;
  language: string;
  difficulty: string;
  moduleCount: number;
  lessonsPerModule: number;
  questionsPerQuiz: number;
  extraInstructions: string;
  referenceInput: string;
  format: Format;
  toggles: Toggles;
}

function buildPrompt(a: BuildArgs): string {
  const t = a.toggles;
  const enabled = (Object.keys(t) as (keyof Toggles)[]).filter((k) => t[k]).map((k) => `- ${TOGGLE_LABELS[k]}`);
  const disabled = (Object.keys(t) as (keyof Toggles)[]).filter((k) => !t[k]).map((k) => `- ${TOGGLE_LABELS[k]}`);

  const structure = (() => {
    if (a.target === "lesson") return `Produce ONE lesson on "${a.topic || "<topic>"}".`;
    if (a.target === "module") return `Produce ONE module on "${a.topic || "<topic>"}" containing ${a.lessonsPerModule} sequential lessons.`;
    return `Produce a complete course on "${a.topic || "<topic>"}" with ${a.moduleCount} modules, each containing ${a.lessonsPerModule} sequential lessons.`;
  })();

  const inlineQ = t.inlineQuestions
    ? `Insert at least 2 inline practice questions inside every lesson body using this exact shortcode (the platform parses it):
  [[question type="mcq" q="..." options="A|B|C|D" answer="A" explain="..."]]
  [[question type="truefalse" q="..." answer="true" explain="..."]]
  [[question type="short" q="..." answer="canonical|alt"]]`
    : "Do NOT insert inline question shortcodes.";

  const fileQ = t.fileLinks
    ? `When relevant, add downloadable resource links using:
  [[file title="..." url="https://..." as="button" desc="..."]]
  [[file title="..." url="https://..." as="card" desc="..."]]
  [[file title="..." url="https://..." as="link"]]
Use only real, public URLs you are confident exist; otherwise omit.`
    : "Do NOT include file/download shortcodes.";

  const endQuiz = t.endOfLessonQuiz
    ? `After each lesson, output a JsonQuizzz "embedded_quiz" JSON object with ${a.questionsPerQuiz} questions covering only that lesson. Mix types where useful (multiple_choice_single, multiple_choice_multiple, true_false, short_answer, fill_in_blank, matching, ordering). Schema:
\`\`\`json
{
  "quizId": "lesson-<slug>-quiz",
  "title": "<Lesson title> — Quick check",
  "mode": "practice",
  "sections": [
    {
      "type": "multiple_choice_single",
      "title": "Check your understanding",
      "questions": [
        { "id": "q1", "type": "multiple_choice_single", "question": "...", "options": ["A","B","C","D"], "correctAnswer": "A", "explanation": "...", "points": 1 }
      ]
    }
  ]
}
\`\`\`
Every question MUST include "id", "type", "question", "explanation", and "points".`
    : "Do NOT produce per-lesson embedded quiz JSON.";

  const finalQuiz = (t.finalCourseQuiz && a.target === "course")
    ? `At the very end, output ONE final course-wide quiz (same schema) with ${Math.max(a.questionsPerQuiz * 2, 10)} questions sampled across all modules.`
    : "";

  const reference = a.referenceInput.trim()
    ? `\n---\nREFERENCE MATERIAL (authoritative; do not contradict):\n${a.referenceInput.trim()}\n---\n`
    : "";

  const extra = a.extraInstructions.trim() ? `\nAdditional instructions:\n${a.extraInstructions.trim()}\n` : "";

  return `You are an expert instructional designer building content for JsonQuizzz, a learning platform.

TASK
${structure}

AUDIENCE & STYLE
- Audience: ${a.audience}
- Tone: ${a.tone}
- Language: ${a.language}
- Difficulty: ${a.difficulty}

OUTPUT FORMAT
${FORMAT_INSTRUCTION[a.format]}

STRUCTURE
For a course, return:
1. Course title + 2-3 sentence description + suggested tags
2. Numbered list of modules with title + 1-sentence description
3. For each module, the full ordered list of lessons
4. For each lesson, the fields below

For each lesson include (in order):
- Title
- ${t.estimatedTime ? "Estimated duration in minutes" : "(skip duration)"}
- ${t.difficultyTags ? "Difficulty tag" : ""}
- ${t.prerequisites ? "Prerequisites" : ""}
- ${t.includeObjectives ? "3-5 learning objectives (bulleted)" : ""}
- ${t.includeKeyTerms ? "Key terms with short definitions" : ""}
- Main explanation (the body of the lesson)
- ${t.includeExamples ? "Worked examples" : ""}
- ${t.includeRealWorld ? "Real-world applications" : ""}
- ${t.summary ? "TL;DR summary at the end" : ""}

CONTENT RULES
${enabled.length ? "INCLUDE:\n" + enabled.join("\n") : ""}
${disabled.length ? "\nEXCLUDE:\n" + disabled.join("\n") : ""}
${t.includeMath ? "\nFor math, use KaTeX: inline $a^2 + b^2 = c^2$, block $$\\int_0^1 x\\,dx$$." : ""}
${t.includeCode ? "\nFor code, use fenced code blocks with language hints." : ""}
${t.includeImages ? "\nFor images, use proper Markdown/HTML image syntax with descriptive alt text (placeholder URLs like https://placehold.co/800x400 OK)." : ""}
${t.includeYoutube ? "\nFor video suggestions, embed YouTube via plain links to youtu.be / youtube.com/watch — the platform auto-embeds them." : ""}
${t.bloomsTaxonomy ? "\nFor every quiz question, tag the Bloom's Taxonomy level (Remember/Understand/Apply/Analyze/Evaluate/Create) in the explanation." : ""}

INTERACTIVITY
${inlineQ}

DOWNLOADABLE MATERIALS
${fileQ}

QUIZZES
${endQuiz}
${finalQuiz}
${reference}${extra}
Return the entire result in a single response. Use clear section separators between modules and lessons. Do not add commentary outside the requested structure.`;
}
