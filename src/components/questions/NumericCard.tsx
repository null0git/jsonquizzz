import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Lightbulb, CheckCircle2, XCircle } from 'lucide-react';
import type { NumericQuestion, QuestionResult } from '@/types/quiz';
import { cn } from '@/lib/utils';
import { MathText } from '@/components/MathText';

interface NumericCardProps {
  question: NumericQuestion;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

export function NumericCard({ question, onSubmit, isAnswered, result }: NumericCardProps) {
  const [userInput, setUserInput] = useState('');
  const [showHint, setShowHint] = useState(false);

  const handleSubmit = () => {
    const numericValue = parseFloat(userInput);
    if (isNaN(numericValue)) return;
    
    const isCorrect = Math.abs(numericValue - question.correctAnswer) <= question.tolerance;
    onSubmit({
      questionId: question.id,
      isCorrect,
      pointsEarned: isCorrect ? question.points : 0,
      maxPoints: question.points,
      userAnswer: numericValue,
    });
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

        <div className="space-y-2">
          <Input
            type="number"
            step="any"
            placeholder="Enter your numeric answer..."
            value={isAnswered ? String(result?.userAnswer) : userInput}
            onChange={(e) => setUserInput(e.target.value)}
            disabled={isAnswered}
            className={cn(
              "text-lg",
              isAnswered && result?.isCorrect && "border-green-400 bg-green-50 dark:bg-green-950",
              isAnswered && !result?.isCorrect && "border-red-400 bg-red-50 dark:bg-red-950"
            )}
          />
          {question.tolerance > 0 && !isAnswered && (
            <p className="text-xs text-muted-foreground">
              Tolerance: ±{question.tolerance}
            </p>
          )}
        </div>

        {!isAnswered && (
          <Button 
            onClick={handleSubmit} 
            disabled={!userInput || isNaN(parseFloat(userInput))}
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
                  <span className="font-medium">Incorrect - The correct answer is {question.correctAnswer}</span>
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
