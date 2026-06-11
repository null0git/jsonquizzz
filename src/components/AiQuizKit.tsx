import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Copy, Download, FileJson, BookOpenCheck, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";
import {
  JSONQUIZZZ_AI_SPEC,
  buildEasyPrompt,
  STARTER_QUIZ_JSON,
  type EasyPromptArgs,
} from "@/lib/ai-spec";

const ALL_TYPES = [
  "multiple_choice_single",
  "multiple_choice_multiple",
  "multiple_choice_image",
  "true_false",
  "numeric",
  "short_answer",
  "matching",
  "fill_in_blank",
  "word_bank",
  "ordering",
  "error_identification",
  "reading_comprehension",
  "highlight_word",
  "audio",
  "picture",
  "video",
  "crossword",
  "multi_part",
  "graph_question",
] as const;

function downloadFile(name: string, content: string, mime = "text/plain") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

async function copyText(text: string, label = "Copied") {
  await navigator.clipboard.writeText(text);
  toast.success(label);
}

export default function AdminAiSpec() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BookOpenCheck className="h-5 w-5 text-primary" />
        <h1 className="text-xl sm:text-2xl font-semibold">AI quiz authoring kit</h1>
      </div>
      <p className="text-sm text-muted-foreground">
        Hand this to NotebookLM, ChatGPT, Gemini or Claude once — then use the easy prompt to generate quizzes
        in JsonQuizzz format without re-explaining the schema.
      </p>

      <Tabs defaultValue="spec" className="space-y-4">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="spec"><FileJson className="h-4 w-4 mr-1" /> AI spec (.txt)</TabsTrigger>
          <TabsTrigger value="easy"><Sparkles className="h-4 w-4 mr-1" /> Easy prompt</TabsTrigger>
          <TabsTrigger value="starter"><Wand2 className="h-4 w-4 mr-1" /> Starter JSON</TabsTrigger>
          <TabsTrigger value="validator">JSON validator</TabsTrigger>
        </TabsList>

        <TabsContent value="spec"><SpecTab /></TabsContent>
        <TabsContent value="easy"><EasyTab /></TabsContent>
        <TabsContent value="starter"><StarterTab /></TabsContent>
        <TabsContent value="validator"><ValidatorTab /></TabsContent>
      </Tabs>
    </div>
  );
}

/* ---------------- Spec tab ---------------- */

function SpecTab() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-base">JsonQuizzz AI specification</CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Upload this file (or paste it) into NotebookLM / a custom GPT / Claude project knowledge so the AI
            permanently understands the schema for all 19 question types.
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => copyText(JSONQUIZZZ_AI_SPEC, "Spec copied")}>
            <Copy className="h-4 w-4 mr-1" /> Copy
          </Button>
          <Button size="sm" onClick={() => downloadFile("jsonquizzz-ai-spec.txt", JSONQUIZZZ_AI_SPEC)}>
            <Download className="h-4 w-4 mr-1" /> Download .txt
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Textarea readOnly value={JSONQUIZZZ_AI_SPEC} rows={24} className="font-mono text-xs" />
      </CardContent>
    </Card>
  );
}

/* ---------------- Easy prompt tab ---------------- */

function EasyTab() {
  const [args, setArgs] = useState<EasyPromptArgs>({
    topic: "",
    audience: "high school students",
    count: 10,
    difficulty: "beginner",
    language: "English",
    types: ["multiple_choice_single", "true_false"],
    mode: "practice",
    withMath: false,
    withExplanations: true,
    extra: "",
  });

  const prompt = useMemo(() => buildEasyPrompt(args), [args]);

  const toggleType = (t: string) =>
    setArgs((s) => ({
      ...s,
      types: s.types.includes(t) ? s.types.filter((x) => x !== t) : [...s.types, t],
    }));

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <Card>
        <CardHeader><CardTitle className="text-base">Tell the AI what you want</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label>Topic</Label>
            <Input value={args.topic} onChange={(e) => setArgs({ ...args, topic: e.target.value })}
              placeholder="e.g. World War II key events" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Audience</Label>
              <Input value={args.audience} onChange={(e) => setArgs({ ...args, audience: e.target.value })} />
            </div>
            <div>
              <Label>Language</Label>
              <Input value={args.language} onChange={(e) => setArgs({ ...args, language: e.target.value })} />
            </div>
            <div>
              <Label># Questions</Label>
              <Input type="number" min={1} max={100} value={args.count}
                onChange={(e) => setArgs({ ...args, count: parseInt(e.target.value || "1", 10) })} />
            </div>
            <div>
              <Label>Difficulty</Label>
              <Select value={args.difficulty} onValueChange={(v) => setArgs({ ...args, difficulty: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Mode</Label>
              <Select value={args.mode} onValueChange={(v) => setArgs({ ...args, mode: v as "practice" | "test" })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="practice">Practice</SelectItem>
                  <SelectItem value="test">Test</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Question types</Label>
            <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-auto p-2 border rounded">
              {ALL_TYPES.map((t) => (
                <label key={t} className="flex items-center gap-2 text-xs cursor-pointer p-1 rounded hover:bg-muted">
                  <Checkbox checked={args.types.includes(t)} onCheckedChange={() => toggleType(t)} />
                  <span className="font-mono">{t}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <Switch checked={args.withMath} onCheckedChange={(v) => setArgs({ ...args, withMath: v })} />
              Math (KaTeX)
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <Switch checked={args.withExplanations}
                onCheckedChange={(v) => setArgs({ ...args, withExplanations: v })} />
              Detailed explanations
            </label>
          </div>

          <div>
            <Label>Extra notes (optional)</Label>
            <Textarea rows={3} value={args.extra}
              onChange={(e) => setArgs({ ...args, extra: e.target.value })}
              placeholder="e.g. focus on dates and key figures" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Easy prompt</CardTitle>
          <Button size="sm" onClick={() => copyText(prompt, "Prompt copied")}>
            <Copy className="h-4 w-4 mr-1" /> Copy
          </Button>
        </CardHeader>
        <CardContent>
          <Textarea readOnly value={prompt} rows={20} className="font-mono text-xs" />
          <p className="text-xs text-muted-foreground mt-2">
            Use this AFTER you have uploaded the AI spec file to your chat / NotebookLM source.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

/* ---------------- Starter JSON tab ---------------- */

function StarterTab() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-base">Starter quiz JSON</CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            A minimal valid quiz you can copy and hand-edit.
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => copyText(STARTER_QUIZ_JSON, "JSON copied")}>
            <Copy className="h-4 w-4 mr-1" /> Copy
          </Button>
          <Button size="sm" onClick={() => downloadFile("starter-quiz.json", STARTER_QUIZ_JSON, "application/json")}>
            <Download className="h-4 w-4 mr-1" /> Download
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Textarea readOnly value={STARTER_QUIZ_JSON} rows={20} className="font-mono text-xs" />
      </CardContent>
    </Card>
  );
}

/* ---------------- Validator tab ---------------- */

function ValidatorTab() {
  const [input, setInput] = useState("");
  const [report, setReport] = useState<string>("");

  const validate = () => {
    const issues: string[] = [];
    let json: any;
    try {
      // strip optional ```json fences
      const cleaned = input.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
      json = JSON.parse(cleaned);
    } catch (e: any) {
      setReport(`❌ Invalid JSON: ${e.message}`);
      return;
    }
    if (!json.quizId) issues.push("Missing top-level quizId.");
    if (!json.title) issues.push("Missing top-level title.");
    if (!Array.isArray(json.sections) || !json.sections.length) issues.push("No sections array.");
    (json.sections || []).forEach((s: any, si: number) => {
      if (!s.type) issues.push(`Section ${si}: missing type.`);
      if (!Array.isArray(s.questions)) {
        issues.push(`Section ${si}: missing questions array.`);
        return;
      }
      s.questions.forEach((q: any, qi: number) => {
        const tag = `Section ${si} → Q${qi}`;
        ["id", "type", "question", "explanation", "points"].forEach((f) => {
          if (q[f] === undefined || q[f] === null || q[f] === "") issues.push(`${tag}: missing "${f}".`);
        });
        if (q.type && s.type && q.type !== s.type) issues.push(`${tag}: type "${q.type}" doesn't match section type "${s.type}".`);
        if (!ALL_TYPES.includes(q.type)) issues.push(`${tag}: unknown type "${q.type}".`);
      });
    });
    setReport(issues.length ? `❌ ${issues.length} issue(s):\n\n${issues.join("\n")}` : "✅ Looks valid!");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Quick JSON validator</CardTitle>
        <p className="text-xs text-muted-foreground">
          Paste the AI's output to check for missing fields, wrong types, or unknown question types before uploading.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea rows={12} value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="Paste quiz JSON here..." className="font-mono text-xs" />
        <Button size="sm" onClick={validate}>Validate</Button>
        {report && (
          <pre className="text-xs p-3 rounded bg-muted whitespace-pre-wrap">{report}</pre>
        )}
      </CardContent>
    </Card>
  );
}
