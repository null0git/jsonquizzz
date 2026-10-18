import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';
import type { QuizResult } from '@/types/quiz';

export function EmbeddedQuizResults({ results, onRetry }: { results: QuizResult; onRetry: () => void }) {
  const percent = results.totalPoints > 0 ? Math.round(results.earnedPoints / results.totalPoints * 100) : 0;
  return (
    <main className="min-h-screen bg-background p-4 sm:p-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="space-y-2 text-center">
          <h1 className="text-xl font-bold">Quiz Complete!</h1>
          <p className="break-words text-muted-foreground">{results.quizTitle}</p>
          <p className="text-4xl font-bold text-primary">{percent}%</p>
          <p>{results.earnedPoints}/{results.totalPoints} points</p>
        </header>
        <div className="grid grid-cols-2 gap-4 border-y py-4 text-center">
          <p><strong>{results.correctCount}</strong> Correct</p>
          <p><strong>{results.incorrectCount}</strong> Incorrect</p>
        </div>
        <section aria-label="Section results" className="space-y-3">
          {results.sections.map((section, index) => (
            <div key={index} className="flex justify-between gap-3 border-b pb-3">
              <span className="min-w-0 break-words">{section.sectionTitle}</span>
              <span className="shrink-0 font-medium">{section.earnedPoints}/{section.totalPoints}</span>
            </div>
          ))}
        </section>
        <Button className="w-full gap-2" onClick={onRetry}><RotateCcw className="h-4 w-4" />Try Again</Button>
      </div>
    </main>
  );
}