import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, CheckCircle2, XCircle } from 'lucide-react';
import type { ImageChoiceQuestion, QuestionResult } from '@/types/quiz';
import { cn } from '@/lib/utils';

interface ImageChoiceCardProps {
  question: ImageChoiceQuestion;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

export function ImageChoiceCard({ question, onSubmit, isAnswered, result }: ImageChoiceCardProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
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

  const handleKeyDown = (e: React.KeyboardEvent, optionId: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!isAnswered) {
        setSelectedOption(optionId);
      }
    }
  };

  return (
    <Card className={cn(
      "transition-all duration-300",
      isAnswered && result?.isCorrect && "ring-2 ring-green-500",
      isAnswered && !result?.isCorrect && "ring-2 ring-red-500"
    )}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{question.question}</CardTitle>
            <Badge variant="outline">{question.points} points</Badge>
          </div>
          {question.hint && !isAnswered && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHint(!showHint)}
            >
              <Lightbulb className="h-4 w-4 mr-1" />
              Hint
            </Button>
          )}
        </div>
        {showHint && question.hint && (
          <p className="text-sm text-muted-foreground bg-muted p-2 rounded mt-2">
            💡 {question.hint}
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {question.options.map((option) => {
            const isSelected = selectedOption === option.id;
            const isCorrectOption = option.id === question.correctAnswer;
            const showCorrect = isAnswered && isCorrectOption;
            const showIncorrect = isAnswered && isSelected && !isCorrectOption;
            
            return (
              <div
                key={option.id}
                role="button"
                tabIndex={isAnswered ? -1 : 0}
                onClick={() => !isAnswered && setSelectedOption(option.id)}
                onKeyDown={(e) => handleKeyDown(e, option.id)}
                className={cn(
                  "relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
                  isAnswered && "cursor-default",
                  !isAnswered && isSelected && "border-primary ring-2 ring-primary",
                  !isAnswered && !isSelected && "border-transparent hover:border-muted-foreground/50",
                  showCorrect && "border-green-500 ring-2 ring-green-500",
                  showIncorrect && "border-red-500 ring-2 ring-red-500"
                )}
                aria-label={option.altText}
                aria-pressed={isSelected}
              >
                <div className="aspect-square relative">
                  <img
                    src={option.imageUrl}
                    alt={option.altText}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  
                  {/* Option label */}
                  <div className="absolute top-2 left-2 bg-background/90 backdrop-blur-sm px-2 py-0.5 rounded text-sm font-medium">
                    {option.id}
                  </div>

                  {/* Selection/Result indicator */}
                  {(isSelected || showCorrect) && (
                    <div className={cn(
                      "absolute inset-0 flex items-center justify-center",
                      showCorrect && "bg-green-500/20",
                      showIncorrect && "bg-red-500/20",
                      !isAnswered && isSelected && "bg-primary/10"
                    )}>
                      {showCorrect && (
                        <CheckCircle2 className="h-12 w-12 text-green-600 drop-shadow-lg" />
                      )}
                      {showIncorrect && (
                        <XCircle className="h-12 w-12 text-red-600 drop-shadow-lg" />
                      )}
                      {!isAnswered && isSelected && (
                        <div className="h-8 w-8 rounded-full border-4 border-primary bg-primary/20" />
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Option feedback for incorrect answer */}
        {isAnswered && result && !result.isCorrect && selectedOption && question.optionFeedback?.[selectedOption] && (
          <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-2 rounded">
            {question.optionFeedback[selectedOption]}
          </p>
        )}

        {!isAnswered && (
          <Button 
            onClick={handleSubmit} 
            className="w-full"
            disabled={!selectedOption}
          >
            Submit Answer
          </Button>
        )}

        {isAnswered && result && (
          <div className={cn(
            "p-4 rounded-lg",
            result.isCorrect ? "bg-green-50 dark:bg-green-900/20" : "bg-red-50 dark:bg-red-900/20"
          )}>
            <div className="flex items-center gap-2 mb-2">
              {result.isCorrect ? (
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              ) : (
                <XCircle className="h-5 w-5 text-red-600" />
              )}
              <span className={cn(
                "font-medium",
                result.isCorrect ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"
              )}>
                {result.isCorrect ? "Correct!" : "Incorrect"}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{question.explanation}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
