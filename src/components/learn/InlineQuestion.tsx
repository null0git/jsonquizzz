import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CheckCircle2, XCircle, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  props: Record<string, string>;
}

/**
 * Inline practice question inside a lesson.
 *
 * Shortcode examples:
 *   [[question type="mcq" q="2+2?" options="3|4|5" answer="4" explain="basic"]]
 *   [[question type="truefalse" q="Sky is blue" answer="true" explain="..."]]
 *   [[question type="short" q="Capital of France?" answer="Paris|paris"]]
 */
export function InlineQuestion({ props }: Props) {
  const type = (props.type || "mcq").toLowerCase();
  const q = props.q || props.question || "";
  const explain = props.explain || props.explanation || "";
  const answers = (props.answer || "").split("|").map((s) => s.trim()).filter(Boolean);
  const options = (props.options || "").split("|").map((s) => s.trim()).filter(Boolean);

  const [selected, setSelected] = useState<string | null>(null);
  const [shortVal, setShortVal] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const norm = (s: string) => s.trim().toLowerCase();

  const isCorrect = (() => {
    if (!submitted) return false;
    if (type === "mcq") return selected !== null && answers.map(norm).includes(norm(selected));
    if (type === "truefalse") return selected !== null && norm(selected) === norm(answers[0] || "true");
    if (type === "short") return answers.map(norm).includes(norm(shortVal));
    return false;
  })();

  const submit = () => setSubmitted(true);
  const reset = () => { setSubmitted(false); setSelected(null); setShortVal(""); };

  return (
    <Card className="my-4 border-primary/30 bg-primary/5">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start gap-2">
          <HelpCircle className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
          <p className="font-medium text-sm">{q}</p>
        </div>

        {type === "mcq" && (
          <div className="grid gap-2">
            {options.map((opt) => {
              const isSel = selected === opt;
              const isAns = submitted && answers.map(norm).includes(norm(opt));
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={submitted}
                  onClick={() => setSelected(opt)}
                  className={cn(
                    "text-left text-sm px-3 py-2 rounded-md border transition-colors",
                    submitted && isAns && "border-green-500 bg-green-500/10",
                    submitted && isSel && !isAns && "border-destructive bg-destructive/10",
                    !submitted && isSel && "border-primary bg-primary/10",
                    !submitted && !isSel && "border-border hover:bg-muted",
                  )}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {type === "truefalse" && (
          <div className="flex gap-2">
            {["true", "false"].map((opt) => {
              const isSel = selected === opt;
              const isAns = submitted && norm(opt) === norm(answers[0] || "true");
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={submitted}
                  onClick={() => setSelected(opt)}
                  className={cn(
                    "flex-1 text-sm px-3 py-2 rounded-md border capitalize",
                    submitted && isAns && "border-green-500 bg-green-500/10",
                    submitted && isSel && !isAns && "border-destructive bg-destructive/10",
                    !submitted && isSel && "border-primary bg-primary/10",
                    !submitted && !isSel && "border-border hover:bg-muted",
                  )}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {type === "short" && (
          <Input
            disabled={submitted}
            value={shortVal}
            onChange={(e) => setShortVal(e.target.value)}
            placeholder="Type your answer…"
          />
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          {!submitted ? (
            <Button size="sm" onClick={submit}
              disabled={(type === "short" && !shortVal.trim()) || (type !== "short" && !selected)}>
              Check answer
            </Button>
          ) : (
            <div className="flex items-center gap-2 text-sm">
              {isCorrect ? (
                <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                  <CheckCircle2 className="h-4 w-4" /> Correct
                </span>
              ) : (
                <span className="flex items-center gap-1 text-destructive">
                  <XCircle className="h-4 w-4" /> Not quite
                  {answers.length > 0 && (
                    <span className="text-muted-foreground">— answer: <strong>{answers[0]}</strong></span>
                  )}
                </span>
              )}
            </div>
          )}
          {submitted && (
            <Button size="sm" variant="ghost" onClick={reset}>Try again</Button>
          )}
        </div>

        {submitted && explain && (
          <div className="text-xs text-muted-foreground border-t pt-2">{explain}</div>
        )}
      </CardContent>
    </Card>
  );
}
