import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lightbulb, CheckCircle2, XCircle } from 'lucide-react';
import type { MultipleChoiceQuestion, QuestionResult } from '@/types/quiz';
import { cn } from '@/lib/utils';
import { MathText } from '@/components/MathText';
import { useEliminatorEnabled, useEliminated, EliminatorToggle, EliminateButton } from './ChoiceEliminator';

interface MultipleChoiceCardProps {
  question: MultipleChoiceQuestion;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function MultipleChoiceCard({ question, onSubmit, isAnswered, result }: MultipleChoiceCardProps) {
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [showHint, setShowHint] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const elim = useEliminatorEnabled();
  const { eliminated, toggle: toggleElim, restore } = useEliminated(question.id);
  const pick = (option: string, i: number) => { restore(i); setSelectedOption(option); };

  // Reset local selection when question changes
  useEffect(() => {
    setSelectedOption('');
    setShowHint(false);
  }, [question.id]);

  const handleSubmit = (forced?: string) => {
    const choice = forced ?? selectedOption;
    if (!choice) return;
    const isCorrect = choice === question.correctAnswer;
    onSubmit({
      questionId: question.id,
      isCorrect,
      pointsEarned: isCorrect ? question.points : 0,
      maxPoints: question.points,
      userAnswer: choice,
    });
  };

  // Keyboard: A-Z to select; Enter to submit when a choice is picked
  useEffect(() => {
    if (isAnswered) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key;
      if (/^[a-zA-Z]$/.test(key)) {
        const idx = LETTERS.indexOf(key.toUpperCase());
        if (idx >= 0 && idx < question.options.length) {
          e.preventDefault();
          if (elim.enabled && e.shiftKey) {
            toggleElim(idx);
            if (selectedOption === question.options[idx]) setSelectedOption('');
          } else pick(question.options[idx], idx);
        }
      } else if (key === 'Enter' && selectedOption) {
        e.preventDefault();
        handleSubmit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAnswered, question.options, selectedOption, elim.enabled]);

  return (
    <Card className="w-full max-w-2xl mx-auto overflow-hidden" ref={containerRef as any}>
      <CardHeader>
        <div className="flex items-start justify-between gap-3 min-w-0">
          <CardTitle className="text-lg font-medium leading-relaxed min-w-0 flex-1 break-words">
            <MathText text={question.question} />
          </CardTitle>
          <div className="flex items-center gap-2 flex-shrink-0">
            {!isAnswered && <EliminatorToggle enabled={elim.enabled} onToggle={elim.toggle} />}
            <span className="text-sm text-muted-foreground whitespace-nowrap">
              {question.points} pts
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {question.hint && !isAnswered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHint(!showHint)}
            className="text-muted-foreground"
          >
            <Lightbulb className="h-4 w-4 mr-2" />
            {showHint ? 'Hide Hint' : 'Show Hint'}
          </Button>
        )}

        {showHint && question.hint && !isAnswered && (
          <div className="p-3 bg-accent rounded-lg text-sm">
            💡 <MathText text={question.hint} />
          </div>
        )}

        <div role="radiogroup" aria-label="Answer choices" className="space-y-2">
          {question.options.map((option, index) => {
            const letter = LETTERS[index] ?? String(index + 1);
            const isSelected = isAnswered
              ? result?.userAnswer === option
              : selectedOption === option;
            const isCorrectOption = option === question.correctAnswer;
            const isElim = !isAnswered && elim.enabled && eliminated.has(index);

            const stateBorder = isAnswered && isCorrectOption
              ? 'border-green-500/70 bg-green-500/10'
              : isAnswered && isSelected && !isCorrectOption
                ? 'border-destructive/70 bg-destructive/10'
                : !isAnswered && isSelected
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:bg-accent/50';

            const badgeState = isAnswered && isCorrectOption
              ? 'bg-green-500 text-white border-green-500'
              : isAnswered && isSelected && !isCorrectOption
                ? 'bg-destructive text-destructive-foreground border-destructive'
                : !isAnswered && isSelected
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background text-muted-foreground border-border group-hover:border-primary/40 group-hover:text-foreground';

            return (
              <div key={index} className="flex items-stretch gap-2">
              <button
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={isAnswered}
                onClick={() => !isAnswered && pick(option, index)}
                onDoubleClick={() => !isAnswered && handleSubmit(option)}
                className={cn(
                  'group w-full text-left flex items-start gap-3 p-3 rounded-lg border transition-all',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background',
                  stateBorder,
                  isAnswered && 'cursor-default',
                  isElim && !isSelected && 'opacity-50',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'flex-shrink-0 mt-0.5 h-7 w-7 rounded-full border flex items-center justify-center text-xs font-semibold transition-colors',
                    badgeState,
                  )}
                >
                  {isAnswered && isCorrectOption ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : isAnswered && isSelected && !isCorrectOption ? (
                    <XCircle className="h-4 w-4" />
                  ) : (
                    letter
                  )}
                </span>
                <span className={cn('flex-1 min-w-0 break-words text-sm sm:text-base', isElim && 'line-through decoration-2')}>
                  <MathText text={option} />
                </span>
              </button>
              {!isAnswered && elim.enabled && (
                <EliminateButton
                  letter={letter}
                  eliminated={eliminated.has(index)}
                  onClick={() => { toggleElim(index); if (!eliminated.has(index) && selectedOption === option) setSelectedOption(''); }}
                />
              )}
              </div>
            );
          })}
        </div>

        {!isAnswered && (
          <div className="space-y-2">
            <Button
              onClick={() => handleSubmit()}
              disabled={!selectedOption}
              className="w-full"
            >
              Submit Answer
            </Button>
            <p className="text-[11px] text-muted-foreground text-center">
              Tip: press <kbd className="px-1 py-0.5 rounded border bg-muted text-[10px]">A</kbd>–
              <kbd className="px-1 py-0.5 rounded border bg-muted text-[10px]">
                {LETTERS[Math.max(0, question.options.length - 1)]}
              </kbd>{' '}
              to select{elim.enabled && <>, <kbd className="px-1 py-0.5 rounded border bg-muted text-[10px]">Shift</kbd>+letter to eliminate</>}, <kbd className="px-1 py-0.5 rounded border bg-muted text-[10px]">Enter</kbd> to submit
            </p>
          </div>
        )}

        {isAnswered && (
          <div className="space-y-3 mt-4">
            <div className={cn(
              "flex items-center gap-2 p-3 rounded-lg",
              result?.isCorrect
                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100"
                : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100"
            )}>
              {result?.isCorrect ? (
                <>
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-medium">Correct!</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5" />
                  <span className="font-medium">Incorrect</span>
                </>
              )}
            </div>

            {!result?.isCorrect && question.optionFeedback?.[result?.userAnswer as string] && (
              <div className="p-3 bg-muted rounded-lg text-sm">
                <strong>Why this is wrong:</strong>{' '}
                <MathText text={question.optionFeedback[result?.userAnswer as string]} />
              </div>
            )}

            <div className="p-4 bg-accent rounded-lg border-l-4 border-primary">
              <p className="text-sm font-medium mb-1">Explanation:</p>
              <p className="text-sm text-muted-foreground">
                <MathText text={question.explanation} />
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
