import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, HelpCircle, X } from 'lucide-react';
import type { WordBankQuestion, QuestionResult } from '@/types/quiz';
import { cn } from '@/lib/utils';

interface WordBankCardProps {
  question: WordBankQuestion;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

export function WordBankCard({ question, onSubmit, isAnswered, result }: WordBankCardProps) {
  const [answers, setAnswers] = useState<(string | null)[]>(
    new Array(question.blanks.length).fill(null)
  );
  const [showHint, setShowHint] = useState(false);

  const usedWords = answers.filter(Boolean) as string[];

  const handleWordClick = (word: string) => {
    if (isAnswered) return;
    if (usedWords.includes(word)) return;
    
    // Find first empty blank
    const emptyIndex = answers.findIndex(a => a === null);
    if (emptyIndex !== -1) {
      const newAnswers = [...answers];
      newAnswers[emptyIndex] = word;
      setAnswers(newAnswers);
    }
  };

  const handleRemoveWord = (index: number) => {
    if (isAnswered) return;
    const newAnswers = [...answers];
    newAnswers[index] = null;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    if (answers.some(a => a === null)) return;

    let correctCount = 0;
    question.blanks.forEach((blank, index) => {
      if (answers[index]?.toLowerCase().trim() === blank.correctAnswer.toLowerCase().trim()) {
        correctCount++;
      }
    });

    const isCorrect = correctCount === question.blanks.length;
    const partialScore = correctCount / question.blanks.length;
    const pointsEarned = isCorrect 
      ? question.points 
      : Math.round(partialScore * question.points);

    onSubmit({
      questionId: question.id,
      isCorrect,
      pointsEarned,
      maxPoints: question.points,
      userAnswer: answers,
      partialScore,
    });
  };

  // Parse question text and split by blanks (marked with ___)
  const renderQuestion = () => {
    const parts = question.question.split(/_{3,}/);
    
    return (
      <div className="flex flex-wrap items-center gap-2 text-lg leading-relaxed">
        {parts.map((part, index) => (
          <span key={index} className="inline-flex items-center gap-2">
            {part}
            {index < parts.length - 1 && (
              <span className="inline-block">
                {renderBlank(index)}
              </span>
            )}
          </span>
        ))}
      </div>
    );
  };

  const renderBlank = (index: number) => {
    const userAnswer = isAnswered 
      ? (result?.userAnswer as string[])?.[index] 
      : answers[index];
    const isCorrect = isAnswered && 
      userAnswer?.toLowerCase().trim() === question.blanks[index].correctAnswer.toLowerCase().trim();

    if (!userAnswer) {
      return (
        <span className="inline-flex items-center justify-center min-w-[100px] h-10 px-3 border-2 border-dashed border-muted-foreground/50 rounded-lg bg-muted/30 text-muted-foreground">
          ___
        </span>
      );
    }

    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 min-w-[100px] h-10 px-3 rounded-lg font-medium',
          !isAnswered && 'bg-primary/10 border-2 border-primary cursor-pointer',
          isAnswered && isCorrect && 'bg-green-100 dark:bg-green-900 border-2 border-green-500',
          isAnswered && !isCorrect && 'bg-red-100 dark:bg-red-900 border-2 border-red-500'
        )}
        onClick={() => !isAnswered && handleRemoveWord(index)}
      >
        {userAnswer}
        {!isAnswered && <X className="h-4 w-4 text-muted-foreground" />}
        {isAnswered && isCorrect && <CheckCircle className="h-4 w-4 text-green-500" />}
        {isAnswered && !isCorrect && <XCircle className="h-4 w-4 text-red-500" />}
      </span>
    );
  };

  const displayedWordBank = isAnswered 
    ? question.wordBank 
    : question.wordBank;

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <CardTitle className="text-lg font-medium">Word Bank Fill-in-the-Blank</CardTitle>
          <Badge variant="secondary">{question.points} pts</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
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
            💡 {question.hint}
          </div>
        )}

        {/* Word Bank */}
        <div className="p-4 bg-muted/50 rounded-lg">
          <p className="text-sm font-medium text-muted-foreground mb-3">Word Bank:</p>
          <div className="flex flex-wrap gap-2">
            {displayedWordBank.map((word, index) => {
              const isUsed = usedWords.includes(word);
              return (
                <Button
                  key={index}
                  variant={isUsed ? "ghost" : "secondary"}
                  size="sm"
                  onClick={() => handleWordClick(word)}
                  disabled={isAnswered || isUsed}
                  className={cn(
                    'transition-all',
                    isUsed && 'opacity-40 line-through'
                  )}
                >
                  {word}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Question with blanks */}
        <div className="p-4 bg-card border rounded-lg">
          {renderQuestion()}
        </div>

        {isAnswered && result && (
          <div className={cn(
            'p-4 rounded-lg',
            result.isCorrect ? 'bg-green-50 dark:bg-green-950' : 'bg-amber-50 dark:bg-amber-950'
          )}>
            <div className="flex items-center gap-2 mb-2">
              {result.isCorrect ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="font-medium text-green-700 dark:text-green-400">All Correct!</span>
                </>
              ) : (
                <span className="text-amber-600 dark:text-amber-400 font-medium">
                  Score: {result.pointsEarned}/{result.maxPoints} pts
                </span>
              )}
            </div>
            <div className="text-sm text-muted-foreground mb-2">
              Correct answers: {question.blanks.map(b => b.correctAnswer).join(', ')}
            </div>
            <p className="text-sm text-muted-foreground">{question.explanation}</p>
          </div>
        )}

        {!isAnswered && (
          <Button 
            onClick={handleSubmit} 
            className="w-full"
            disabled={answers.some(a => a === null)}
          >
            Submit Answer
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
