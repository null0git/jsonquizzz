import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lightbulb, CheckCircle2, XCircle } from 'lucide-react';
import type { TrueFalseQuestion, QuestionResult } from '@/types/quiz';
import { cn } from '@/lib/utils';
import { MathText } from '@/components/MathText';

interface TrueFalseCardProps {
  question: TrueFalseQuestion;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

export function TrueFalseCard({ question, onSubmit, isAnswered, result }: TrueFalseCardProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<boolean | null>(null);
  const [showHint, setShowHint] = useState(false);

  const handleSubmit = () => {
    if (selectedAnswer === null) return;
    
    const isCorrect = selectedAnswer === question.correctAnswer;
    onSubmit({
      questionId: question.id,
      isCorrect,
      pointsEarned: isCorrect ? question.points : 0,
      maxPoints: question.points,
      userAnswer: selectedAnswer,
    });
  };

  const renderButton = (value: boolean, label: string) => {
    const isSelected = isAnswered 
      ? result?.userAnswer === value 
      : selectedAnswer === value;
    const isCorrectOption = value === question.correctAnswer;
    
    return (
      <button
        onClick={() => !isAnswered && setSelectedAnswer(value)}
        disabled={isAnswered}
        className={cn(
          "flex-1 p-4 rounded-lg border-2 font-medium transition-all",
          isAnswered && isCorrectOption && "bg-green-50 border-green-400 text-green-700 dark:bg-green-950 dark:border-green-600 dark:text-green-300",
          isAnswered && isSelected && !isCorrectOption && "bg-red-50 border-red-400 text-red-700 dark:bg-red-950 dark:border-red-600 dark:text-red-300",
          !isAnswered && isSelected && "border-primary bg-accent",
          !isAnswered && !isSelected && "border-border hover:bg-accent/50",
          isAnswered && "cursor-default"
        )}
      >
        <div className="flex items-center justify-center gap-2">
          {label}
          {isAnswered && isCorrectOption && <CheckCircle2 className="h-5 w-5" />}
          {isAnswered && isSelected && !isCorrectOption && <XCircle className="h-5 w-5" />}
        </div>
      </button>
    );
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg font-medium leading-relaxed">
            <MathText text={question.question} />
          </CardTitle>
          <span className="text-sm text-muted-foreground whitespace-nowrap ml-4">
            {question.points} pts
          </span>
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

        <div className="flex gap-4">
          {renderButton(true, 'True')}
          {renderButton(false, 'False')}
        </div>

        {!isAnswered && (
          <Button 
            onClick={handleSubmit} 
            disabled={selectedAnswer === null}
            className="w-full"
          >
            Submit Answer
          </Button>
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

            <div className="p-4 bg-accent rounded-lg border-l-4 border-primary">
              <p className="text-sm font-medium mb-1">Explanation:</p>
              <p className="text-sm text-muted-foreground"><MathText text={question.explanation} /></p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
