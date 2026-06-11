import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Copy, Download, FileJson, BookOpenCheck, Sparkles, Wand2,
  ExternalLink, History, Trash2, FileText,
} from "lucide-react";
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

const HISTORY_KEY = "jqz_prompt_history_v1";
const MAX_HISTORY = 10;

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

function approxTokens(s: string) {
  return Math.max(1, Math.round(s.length / 4));
}

export default function AiQuizKit() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BookOpenCheck className="h-5 w-5 text-primary" />
        <h1 className="text-xl sm:text-2xl font-semibold">AI quiz authoring kit</h1>
      </div>
      <p className="text-sm text-muted-foreground">
        Teach any AI (NotebookLM, ChatGPT, Gemini, Claude) the JsonQuizzz schema once, then generate
        valid quizzes forever with a simple human prompt.
      </p>

      <Tabs defaultValue="spec" className="space-y-4">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="spec"><FileJson className="h-4 w-4 mr-1" /> AI spec</TabsTrigger>
          <TabsTrigger value="easy"><Sparkles className="h-4 w-4 mr-1" /> Easy prompt</TabsTrigger>
          <TabsTrigger value="starter"><Wand2 className="h-4 w-4 mr-1" /> Starter JSON</TabsTrigger>
          <TabsTrigger value="validator">JSON validator</TabsTrigger>
          <TabsTrigger value="howto">How to use</TabsTrigger>
        </TabsList>

        <TabsContent value="spec"><SpecTab /></TabsContent>
        <TabsContent value="easy"><EasyTab /></TabsContent>
        <TabsContent value="starter"><StarterTab /></TabsContent>
        <TabsContent value="validator"><ValidatorTab /></TabsContent>
        <TabsContent value="howto"><HowToTab /></TabsContent>
      </Tabs>
    </div>
  );
}

/* ---------------- Spec tab ---------------- */

function SpecTab() {
  const charCount = JSONQUIZZZ_AI_SPEC.length;
  const tokenCount = approxTokens(JSONQUIZZZ_AI_SPEC);
  return (
    <Card>
      <CardHeader className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <CardTitle className="text-base">JsonQuizzz AI specification</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Upload this once into NotebookLM (as a source), a Custom GPT (as knowledge), or a Claude
              Project so the AI permanently understands all 19 question types.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => copyText(JSONQUIZZZ_AI_SPEC, "Spec copied")}>
              <Copy className="h-4 w-4 mr-1" /> Copy
            </Button>
            <Button size="sm" variant="outline" onClick={() => downloadFile("jsonquizzz-ai-spec.txt", JSONQUIZZZ_AI_SPEC)}>
              <Download className="h-4 w-4 mr-1" /> .txt
            </Button>
            <Button size="sm" onClick={() => downloadFile("jsonquizzz-ai-spec.md", JSONQUIZZZ_AI_SPEC, "text/markdown")}>
              <Download className="h-4 w-4 mr-1" /> .md
            </Button>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Badge variant="secondary">{charCount.toLocaleString()} chars</Badge>
          <Badge variant="secondary">~{tokenCount.toLocaleString()} tokens</Badge>
          <Badge variant="secondary">19 question types</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <Textarea readOnly value={JSONQUIZZZ_AI_SPEC} rows={22} className="font-mono text-xs" />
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

  const [history, setHistory] = useState<{ topic: string; prompt: string; ts: number }[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch { /* ignore */ }
  }, []);

  const prompt = useMemo(() => buildEasyPrompt(args), [args]);
  const charCount = prompt.length;
  const tokenCount = approxTokens(prompt);

  const toggleType = (t: string) =>
    setArgs((s) => ({
      ...s,
      types: s.types.includes(t) ? s.types.filter((x) => x !== t) : [...s.types, t],
    }));

  const saveToHistory = () => {
    const entry = { topic: args.topic || "Untitled", prompt, ts: Date.now() };
    const next = [entry, ...history.filter((h) => h.prompt !== prompt)].slice(0, MAX_HISTORY);
    setHistory(next);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    toast.success("Saved to history");
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  };

  const copyAndOpen = async (url: string) => {
    await navigator.clipboard.writeText(prompt);
    toast.success("Prompt copied — paste it into the new tab");
    window.open(url, "_blank", "noopener,noreferrer");
  };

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

          <div className="flex items-center gap-4 flex-wrap">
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

      <div className="space-y-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 gap-2">
            <CardTitle className="text-base">Your prompt</CardTitle>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={saveToHistory}>
                <History className="h-4 w-4 mr-1" /> Save
              </Button>
              <Button size="sm" onClick={() => copyText(prompt, "Prompt copied")}>
                <Copy className="h-4 w-4 mr-1" /> Copy
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea readOnly value={prompt} rows={14} className="font-mono text-xs" />
            <div className="flex gap-2 flex-wrap">
              <Badge variant="secondary">{charCount.toLocaleString()} chars</Badge>
              <Badge variant="secondary">~{tokenCount.toLocaleString()} tokens</Badge>
            </div>
            <div>
              <Label className="text-xs">Open with prompt copied to clipboard</Label>
              <div className="flex gap-2 flex-wrap mt-1.5">
                <Button size="sm" variant="outline" onClick={() => copyAndOpen("https://notebooklm.google.com/")}>
                  <ExternalLink className="h-3.5 w-3.5 mr-1" /> NotebookLM
                </Button>
                <Button size="sm" variant="outline" onClick={() => copyAndOpen("https://chat.openai.com/")}>
                  <ExternalLink className="h-3.5 w-3.5 mr-1" /> ChatGPT
                </Button>
                <Button size="sm" variant="outline" onClick={() => copyAndOpen("https://gemini.google.com/app")}>
                  <ExternalLink className="h-3.5 w-3.5 mr-1" /> Gemini
                </Button>
                <Button size="sm" variant="outline" onClick={() => copyAndOpen("https://claude.ai/new")}>
                  <ExternalLink className="h-3.5 w-3.5 mr-1" /> Claude
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {history.length > 0 && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base">Recent prompts</CardTitle>
              <Button size="sm" variant="ghost" onClick={clearHistory}>
                <Trash2 className="h-4 w-4 mr-1" /> Clear
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {history.map((h) => (
                <div key={h.ts} className="flex items-center justify-between gap-2 p-2 border rounded text-xs">
                  <div className="truncate">
                    <div className="font-medium truncate">{h.topic}</div>
                    <div className="text-muted-foreground">{new Date(h.ts).toLocaleString()}</div>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => copyText(h.prompt, "Copied")}>
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

/* ---------------- Starter JSON tab ---------------- */

function StarterTab() {
  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 space-y-0">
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
  const [pretty, setPretty] = useState<string>("");

  const validate = () => {
    const issues: string[] = [];
    let json: any;
    try {
      const cleaned = input.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
      json = JSON.parse(cleaned);
      setPretty(JSON.stringify(json, null, 2));
    } catch (e: any) {
      setReport(`❌ Invalid JSON: ${e.message}`);
      setPretty("");
      return;
    }
    if (!json.quizId) issues.push("Missing top-level quizId.");
    if (!json.title) issues.push("Missing top-level title.");
    if (!Array.isArray(json.sections) || !json.sections.length) issues.push("No sections array.");
    let qCount = 0;
    (json.sections || []).forEach((s: any, si: number) => {
      if (!s.type) issues.push(`Section ${si}: missing type.`);
      if (!Array.isArray(s.questions)) {
        issues.push(`Section ${si}: missing questions array.`);
        return;
      }
      s.questions.forEach((q: any, qi: number) => {
        qCount++;
        const tag = `Section ${si} → Q${qi}`;
        ["id", "type", "question", "explanation", "points"].forEach((f) => {
          if (q[f] === undefined || q[f] === null || q[f] === "") issues.push(`${tag}: missing "${f}".`);
        });
        if (q.type && s.type && q.type !== s.type) issues.push(`${tag}: type "${q.type}" doesn't match section type "${s.type}".`);
        if (q.type && !ALL_TYPES.includes(q.type)) issues.push(`${tag}: unknown type "${q.type}".`);
      });
    });
    setReport(issues.length
      ? `❌ ${issues.length} issue(s) across ${qCount} question(s):\n\n${issues.join("\n")}`
      : `✅ Looks valid — ${qCount} question(s) across ${json.sections.length} section(s).`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Quick JSON validator</CardTitle>
        <p className="text-xs text-muted-foreground">
          Paste the AI's output to check for missing fields, wrong types, or unknown question types before importing.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea rows={12} value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="Paste quiz JSON here..." className="font-mono text-xs" />
        <div className="flex gap-2 flex-wrap">
          <Button size="sm" onClick={validate}>Validate</Button>
          {pretty && (
            <>
              <Button size="sm" variant="outline" onClick={() => copyText(pretty, "Formatted JSON copied")}>
                <Copy className="h-4 w-4 mr-1" /> Copy formatted
              </Button>
              <Button size="sm" variant="outline" onClick={() => downloadFile("quiz.json", pretty, "application/json")}>
                <Download className="h-4 w-4 mr-1" /> Download .json
              </Button>
            </>
          )}
        </div>
        {report && (
          <pre className="text-xs p-3 rounded bg-muted whitespace-pre-wrap">{report}</pre>
        )}
      </CardContent>
    </Card>
  );
}

/* ---------------- How-to tab ---------------- */

function HowToTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <FileText className="h-4 w-4" /> How to use this kit
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm leading-relaxed">
        <ol className="list-decimal pl-5 space-y-2">
          <li>Open the <strong>AI spec</strong> tab and download <code>jsonquizzz-ai-spec.txt</code> (or <code>.md</code>).</li>
          <li>
            Give it to your AI <em>once</em>:
            <ul className="list-disc pl-5 mt-1 space-y-1 text-muted-foreground">
              <li><strong>NotebookLM</strong> → New notebook → <em>Add source</em> → upload the file.</li>
              <li><strong>ChatGPT</strong> → create a <em>Custom GPT</em> → paste into <em>Instructions</em> or upload as Knowledge.</li>
              <li><strong>Claude</strong> → create a <em>Project</em> → add the file to Project Knowledge.</li>
              <li><strong>Gemini Gem</strong> → paste into the Gem's instructions.</li>
            </ul>
          </li>
          <li>Open the <strong>Easy prompt</strong> tab, fill in topic / audience / question types, and copy the short prompt.</li>
          <li>Paste it into the same chat — the AI already knows the schema, so it returns a valid quiz JSON.</li>
          <li>Run the JSON through the <strong>Validator</strong> tab, then upload it on the homepage to play.</li>
        </ol>
        <p className="text-xs text-muted-foreground">
          Tip: bookmark this page. Your easy prompts are saved locally in <em>Recent prompts</em>.
        </p>
      </CardContent>
    </Card>
  );
}
