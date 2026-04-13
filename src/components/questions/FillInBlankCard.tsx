import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle, XCircle, HelpCircle } from 'lucide-react';
import type { FillInBlankQuestion, QuestionResult } from '@/types/quiz';
import { cn } from '@/lib/utils';
import { MathText } from '@/components/MathText';

interface FillInBlankCardProps {
  question: FillInBlankQuestion;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

export function FillInBlankCard({ question, onSubmit, isAnswered, result }: FillInBlankCardProps) {
  const [answers, setAnswers] = useState<string[]>(
    new Array(question.blanks.length).fill('')
  );
  const [showHint, setShowHint] = useState(false);

  const handleAnswerChange = (index: number, value: string) => {
    if (isAnswered) return;
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    if (answers.some(a => !a)) return;

    let correctCount = 0;
    question.blanks.forEach((blank, index) => {
      if (answers[index].toLowerCase().trim() === blank.correctAnswer.toLowerCase().trim()) {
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

  const renderQuestion = () => {
    const parts = question.question.split(/_{3,}/);
    
    return (
      <div className="flex flex-wrap items-center gap-2 text-lg">
        {parts.map((part, index) => (
          <span key={index} className="inline-flex items-center gap-2">
            <MathText text={part} />
            {index < parts.length - 1 && (
              <span className="inline-block min-w-[120px]">
                {renderBlankInput(index)}
              </span>
            )}
          </span>
        ))}
      </div>
    );
  };

  const renderBlankInput = (index: number) => {
    const blank = question.blanks[index];
    const userAnswer = isAnswered ? (result?.userAnswer as string[])?.[index] : answers[index];
    const isCorrect = isAnswered && userAnswer?.toLowerCase().trim() === blank.correctAnswer.toLowerCase().trim();

    if (blank.options && blank.options.length > 0) {
      return (
        <Select
          value={userAnswer || ''}
          onValueChange={(value) => handleAnswerChange(index, value)}
          disabled={isAnswered}
        >
          <SelectTrigger 
            className={cn(
              'w-[140px]',
              isAnswered && isCorrect && 'border-green-500 bg-green-50 dark:bg-green-950',
              isAnswered && !isCorrect && 'border-red-500 bg-red-50 dark:bg-red-950'
            )}
          >
            <SelectValue placeholder="Select..." />
          </SelectTrigger>
          <SelectContent>
            {blank.options.map((option, optIndex) => (
              <SelectItem key={optIndex} value={option}>
                <MathText text={option} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }

    return (
      <Input
        value={userAnswer || ''}
        onChange={(e) => handleAnswerChange(index, e.target.value)}
        disabled={isAnswered}
        className={cn(
          'w-[140px] text-center',
          isAnswered && isCorrect && 'border-green-500 bg-green-50 dark:bg-green-950',
          isAnswered && !isCorrect && 'border-red-500 bg-red-50 dark:bg-red-950'
        )}
        placeholder="..."
      />
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <CardTitle className="text-lg font-medium">Fill in the Blanks</CardTitle>
          <Badge variant="secondary">{question.points} pts</Badge>
        </div>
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

        <div className="p-4 bg-muted/50 rounded-lg">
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
            <p className="text-sm text-muted-foreground"><MathText text={question.explanation} /></p>
          </div>
        )}

        {!isAnswered && (
          <Button 
            onClick={handleSubmit} 
            className="w-full"
            disabled={answers.some(a => !a)}
          >
            Submit Answer
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
