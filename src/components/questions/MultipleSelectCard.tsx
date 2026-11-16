import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, HelpCircle } from 'lucide-react';
import type { MultipleSelectQuestion, QuestionResult } from '@/types/quiz';
import { cn } from '@/lib/utils';
import { MathText } from '@/components/MathText';
import { useEliminatorEnabled, useEliminated, EliminatorToggle, EliminateButton } from './ChoiceEliminator';

interface MultipleSelectCardProps {
  question: MultipleSelectQuestion;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

export function MultipleSelectCard({ question, onSubmit, isAnswered, result }: MultipleSelectCardProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const elim = useEliminatorEnabled();
  const { eliminated, toggle: toggleElim, restore } = useEliminated(question.id);

  const handleToggle = (option: string) => {
    if (isAnswered) return;
    setSelectedAnswers(prev => 
      prev.includes(option) 
        ? prev.filter(a => a !== option)
        : [...prev, option]
    );
  };

  const handleSubmit = () => {
    if (selectedAnswers.length === 0) return;

    const correctSet = new Set(question.correctAnswers);
    const selectedSet = new Set(selectedAnswers);
    
    let correctSelections = 0;
    let incorrectSelections = 0;
    
    selectedAnswers.forEach(answer => {
      if (correctSet.has(answer)) {
        correctSelections++;
      } else {
        incorrectSelections++;
      }
    });

    const isCorrect = correctSelections === question.correctAnswers.length && incorrectSelections === 0;
    const partialScore = Math.max(0, (correctSelections - incorrectSelections) / question.correctAnswers.length);
    const pointsEarned = isCorrect ? question.points : Math.round(partialScore * question.points);

    onSubmit({
      questionId: question.id,
      isCorrect,
      pointsEarned,
      maxPoints: question.points,
      userAnswer: selectedAnswers,
      partialScore,
    });
  };

  const getOptionStyle = (option: string) => {
    if (!isAnswered) {
      return selectedAnswers.includes(option) 
        ? 'border-primary bg-primary/10' 
        : 'hover:bg-muted/50';
    }

    const isSelected = (result?.userAnswer as string[])?.includes(option);
    const isCorrect = question.correctAnswers.includes(option);

    if (isCorrect && isSelected) return 'border-green-500 bg-green-50 dark:bg-green-950';
    if (isCorrect && !isSelected) return 'border-green-500 bg-green-50/50 dark:bg-green-950/50';
    if (!isCorrect && isSelected) return 'border-red-500 bg-red-50 dark:bg-red-950';
    return 'opacity-50';
  };

  return (
    <Card className="w-full overflow-hidden">
      <CardHeader>
        <div className="flex items-start justify-between gap-3 min-w-0">
          <CardTitle className="text-lg font-medium leading-relaxed min-w-0 flex-1 break-words">
            <MathText text={question.question} />
          </CardTitle>
          <div className="flex items-center gap-2 flex-shrink-0">
            {!isAnswered && <EliminatorToggle enabled={elim.enabled} onToggle={elim.toggle} />}
            <Badge variant="secondary">{question.points} pts</Badge>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">Select all that apply</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {question.hint && !isAnswered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHint(!showHint)}
            className="gap-2 text-muted-foreground"
          >
            <HelpCircle className="h-4 w-4" />
            {showHint ? 'Hide Hint' : 'Show Hint'}
          </Button>
        )}

        {showHint && question.hint && (
          <div className="p-3 bg-muted rounded-lg text-sm">
            💡 <MathText text={question.hint} />
          </div>
        )}

        <div className="space-y-3">
          {question.options.map((option, index) => {
            const isSelected = isAnswered 
              ? (result?.userAnswer as string[])?.includes(option)
              : selectedAnswers.includes(option);
            const isCorrect = question.correctAnswers.includes(option);
            const isElim = !isAnswered && elim.enabled && eliminated.has(index);

            return (
              <div key={index} className="flex items-stretch gap-2">
              <div
                onClick={() => { restore(index); handleToggle(option); }}
                className={cn(
                  'flex items-start gap-3 p-4 rounded-lg border-2 transition-all cursor-pointer min-w-0',
                  getOptionStyle(option),
                  'flex-1',
                  isAnswered && 'cursor-default',
                  isElim && !isSelected && 'opacity-50'
                )}
              >
                <Checkbox
                  checked={isSelected}
                  disabled={isAnswered}
                  className="pointer-events-none mt-1 flex-shrink-0"
                />
                <span className={cn('flex-1 min-w-0 break-words', isElim && 'line-through decoration-2')}><MathText text={option} /></span>
                {isAnswered && isCorrect && (
                  <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                )}
                {isAnswered && isSelected && !isCorrect && (
                  <XCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                )}
              </div>
              {!isAnswered && elim.enabled && (
                <EliminateButton
                  letter={String.fromCharCode(65 + index)}
                  eliminated={eliminated.has(index)}
                  onClick={() => {
                    if (!eliminated.has(index) && selectedAnswers.includes(option)) handleToggle(option);
                    toggleElim(index);
                  }}
                />
              )}
              </div>
            );
          })}
        </div>

        {isAnswered && result && (
          <div className={cn(
            'p-4 rounded-lg',
            result.isCorrect ? 'bg-green-50 dark:bg-green-950' : 'bg-amber-50 dark:bg-amber-950'
          )}>
            <div className="flex items-center gap-2 mb-2">
              {result.isCorrect ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <div className="text-amber-600 dark:text-amber-400 font-medium">
                  Partial Credit: {result.pointsEarned}/{result.maxPoints} pts
                </div>
              )}
            </div>
            <p className="text-sm text-muted-foreground"><MathText text={question.explanation} /></p>
          </div>
        )}

        {!isAnswered && (
          <Button 
            onClick={handleSubmit} 
            className="w-full"
            disabled={selectedAnswers.length === 0}
          >
            Submit Answer
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
