import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Lightbulb, CheckCircle2, XCircle, GripVertical } from 'lucide-react';
import type { MatchingQuestion, QuestionResult } from '@/types/quiz';
import { cn } from '@/lib/utils';

interface MatchingCardProps {
  question: MatchingQuestion;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

export function MatchingCard({ question, onSubmit, isAnswered, result }: MatchingCardProps) {
  const [showHint, setShowHint] = useState(false);
  const [userMatches, setUserMatches] = useState<Record<string, string>>({});

  const leftItems = useMemo(() => Object.keys(question.pairs), [question.pairs]);
  const rightItems = useMemo(() => {
    const items = Object.values(question.pairs);
    // Shuffle the right items
    return [...items].sort(() => Math.random() - 0.5);
  }, [question.pairs]);

  // Initialize empty matches
  useEffect(() => {
    if (!isAnswered) {
      const initial: Record<string, string> = {};
      leftItems.forEach(item => {
        initial[item] = '';
      });
      setUserMatches(initial);
    }
  }, [leftItems, isAnswered]);

  const handleMatch = (leftItem: string, rightItem: string) => {
    setUserMatches(prev => {
      const updated = { ...prev };
      // If another row already has this value, clear it (swap logic)
      const existingKey = Object.keys(updated).find(
        key => key !== leftItem && updated[key] === rightItem
      );
      if (existingKey) {
        updated[existingKey] = '';
      }
      updated[leftItem] = rightItem;
      return updated;
    });
  };

  const allMatched = useMemo(() => {
    return leftItems.every(item => userMatches[item] && userMatches[item] !== '');
  }, [leftItems, userMatches]);

  const handleSubmit = () => {
    if (!allMatched) return;

    // Check if all matches are correct
    const isCorrect = leftItems.every(
      leftItem => userMatches[leftItem] === question.pairs[leftItem]
    );

    onSubmit({
      questionId: question.id,
      isCorrect,
      pointsEarned: isCorrect ? question.points : 0,
      maxPoints: question.points,
      userAnswer: userMatches,
    });
  };

  const getMatchStatus = (leftItem: string): 'correct' | 'incorrect' | null => {
    if (!isAnswered || !result) return null;
    const userAnswer = (result.userAnswer as Record<string, string>)[leftItem];
    return userAnswer === question.pairs[leftItem] ? 'correct' : 'incorrect';
  };

  const getUsedRightItems = useMemo(() => {
    return new Set(Object.values(userMatches).filter(v => v !== ''));
  }, [userMatches]);

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg font-medium leading-relaxed">
            {question.question}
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
            💡 {question.hint}
          </div>
        )}

        <div className="space-y-3">
          {leftItems.map((leftItem) => {
            const matchStatus = getMatchStatus(leftItem);
            const displayValue = isAnswered 
              ? (result?.userAnswer as Record<string, string>)?.[leftItem] 
              : userMatches[leftItem];
            
            return (
              <div
                key={leftItem}
                className={cn(
                  "flex items-center gap-4 p-3 rounded-lg border transition-colors",
                  matchStatus === 'correct' && "bg-green-50 border-green-300 dark:bg-green-950 dark:border-green-800",
                  matchStatus === 'incorrect' && "bg-red-50 border-red-300 dark:bg-red-950 dark:border-red-800",
                  matchStatus === null && "bg-background"
                )}
              >
                <GripVertical className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1 font-medium">{leftItem}</div>
                <div className="text-muted-foreground">→</div>
                <div className="flex-1">
                  {isAnswered ? (
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "p-2 rounded border flex-1",
                        matchStatus === 'correct' && "border-green-400",
                        matchStatus === 'incorrect' && "border-red-400"
                      )}>
                        {displayValue || 'Not matched'}
                      </span>
                      {matchStatus === 'correct' && (
                        <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                      )}
                      {matchStatus === 'incorrect' && (
                        <div className="flex items-center gap-1 shrink-0">
                          <XCircle className="h-5 w-5 text-red-600" />
                          <span className="text-xs text-green-600 font-medium">
                            ({question.pairs[leftItem]})
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <Select
                      value={userMatches[leftItem] || ''}
                      onValueChange={(value) => handleMatch(leftItem, value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select match..." />
                      </SelectTrigger>
                      <SelectContent>
                        {rightItems.map((rightItem) => (
                          <SelectItem 
                            key={rightItem} 
                            value={rightItem}
                            disabled={getUsedRightItems.has(rightItem) && userMatches[leftItem] !== rightItem}
                          >
                            {rightItem}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {!isAnswered && (
          <Button 
            onClick={handleSubmit} 
            disabled={!allMatched}
            className="w-full"
          >
            Submit All Matches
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
                  <span className="font-medium">All matches correct!</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5" />
                  <span className="font-medium">Some matches are incorrect</span>
                </>
              )}
            </div>

            <div className="p-4 bg-accent rounded-lg border-l-4 border-primary">
              <p className="text-sm font-medium mb-1">Explanation:</p>
              <p className="text-sm text-muted-foreground">{question.explanation}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
