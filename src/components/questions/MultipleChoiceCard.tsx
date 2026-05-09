import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Lightbulb, CheckCircle2, XCircle } from 'lucide-react';
import type { MultipleChoiceQuestion, QuestionResult } from '@/types/quiz';
import { cn } from '@/lib/utils';
import { MathText } from '@/components/MathText';

interface MultipleChoiceCardProps {
  question: MultipleChoiceQuestion;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

export function MultipleChoiceCard({ question, onSubmit, isAnswered, result }: MultipleChoiceCardProps) {
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [showHint, setShowHint] = useState(false);

  const handleSubmit = () => {
    if (!selectedOption) return;
    
    const isCorrect = selectedOption === question.correctAnswer;
    onSubmit({
      questionId: question.id,
      isCorrect,
      pointsEarned: isCorrect ? question.points : 0,
      maxPoints: question.points,
      userAnswer: selectedOption,
    });
  };

  return (
    <Card className="w-full max-w-2xl mx-auto overflow-hidden">
      <CardHeader>
        <div className="flex items-start justify-between gap-3 min-w-0">
          <CardTitle className="text-lg font-medium leading-relaxed min-w-0 flex-1 break-words">
            <MathText text={question.question} />
          </CardTitle>
          <span className="text-sm text-muted-foreground whitespace-nowrap flex-shrink-0">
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

        <RadioGroup
          value={isAnswered ? (result?.userAnswer as string) : selectedOption}
          onValueChange={setSelectedOption}
          disabled={isAnswered}
          className="space-y-2"
        >
          {question.options.map((option, index) => {
            const isSelected = isAnswered 
              ? result?.userAnswer === option 
              : selectedOption === option;
            const isCorrectOption = option === question.correctAnswer;
            
            return (
              <div
                key={index}
                className={cn(
                  "flex items-start gap-3 p-3 rounded-lg border transition-colors min-w-0",
                  isAnswered && isCorrectOption && "bg-green-50 border-green-300 dark:bg-green-950 dark:border-green-800",
                  isAnswered && isSelected && !isCorrectOption && "bg-red-50 border-red-300 dark:bg-red-950 dark:border-red-800",
                  !isAnswered && isSelected && "border-primary bg-accent",
                  !isAnswered && !isSelected && "hover:bg-accent/50"
                )}
              >
                <RadioGroupItem value={option} id={`option-${index}`} className="mt-1 flex-shrink-0" />
                <Label
                  htmlFor={`option-${index}`}
                  className="flex-1 min-w-0 cursor-pointer break-words"
                >
                  <MathText text={option} />
                </Label>
                {isAnswered && isCorrectOption && (
                  <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                )}
                {isAnswered && isSelected && !isCorrectOption && (
                  <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                )}
              </div>
            );
          })}
        </RadioGroup>

        {!isAnswered && (
          <Button 
            onClick={handleSubmit} 
            disabled={!selectedOption}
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

            {!result?.isCorrect && question.optionFeedback?.[result?.userAnswer as string] && (
              <div className="p-3 bg-muted rounded-lg text-sm">
                <strong>Why this is wrong:</strong> <MathText text={question.optionFeedback[result?.userAnswer as string]} />
              </div>
            )}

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
