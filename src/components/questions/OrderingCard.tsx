import { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, HelpCircle, GripVertical, ArrowUp, ArrowDown } from 'lucide-react';
import type { OrderingQuestion, QuestionResult } from '@/types/quiz';
import { cn } from '@/lib/utils';

interface OrderingCardProps {
  question: OrderingQuestion;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

export function OrderingCard({ question, onSubmit, isAnswered, result }: OrderingCardProps) {
  const [items, setItems] = useState<string[]>(() => {
    // Shuffle items initially
    return [...question.items].sort(() => Math.random() - 0.5);
  });
  const [showHint, setShowHint] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const moveItem = useCallback((fromIndex: number, toIndex: number) => {
    if (isAnswered) return;
    setItems(prev => {
      const newItems = [...prev];
      const [removed] = newItems.splice(fromIndex, 1);
      newItems.splice(toIndex, 0, removed);
      return newItems;
    });
  }, [isAnswered]);

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== index) {
      moveItem(draggedIndex, index);
      setDraggedIndex(index);
    }
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleSubmit = () => {
    const isCorrect = items.every((item, index) => item === question.correctOrder[index]);
    
    // Calculate partial credit based on items in correct position
    let correctPositions = 0;
    items.forEach((item, index) => {
      if (item === question.correctOrder[index]) {
        correctPositions++;
      }
    });

    const partialScore = correctPositions / items.length;
    const pointsEarned = isCorrect 
      ? question.points 
      : Math.round(partialScore * question.points);

    onSubmit({
      questionId: question.id,
      isCorrect,
      pointsEarned,
      maxPoints: question.points,
      userAnswer: items,
      partialScore,
    });
  };

  const displayItems = isAnswered ? (result?.userAnswer as string[]) : items;

  const getItemStyle = (item: string, index: number) => {
    if (!isAnswered) {
      return draggedIndex === index ? 'opacity-50 scale-105' : '';
    }
    
    const isCorrectPosition = item === question.correctOrder[index];
    return isCorrectPosition 
      ? 'border-green-500 bg-green-50 dark:bg-green-950' 
      : 'border-red-500 bg-red-50 dark:bg-red-950';
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <CardTitle className="text-lg font-medium leading-relaxed">
            {question.question}
          </CardTitle>
          <Badge variant="secondary">{question.points} pts</Badge>
        </div>
        <p className="text-sm text-muted-foreground">Drag items to arrange in correct order</p>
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
            💡 {question.hint}
          </div>
        )}

        <div className="space-y-2">
          {displayItems.map((item, index) => (
            <div
              key={`${item}-${index}`}
              draggable={!isAnswered}
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={cn(
                'flex items-center gap-3 p-4 rounded-lg border-2 transition-all',
                !isAnswered && 'cursor-grab active:cursor-grabbing hover:bg-muted/50',
                getItemStyle(item, index)
              )}
            >
              <div className="flex items-center gap-2 text-muted-foreground">
                {!isAnswered && <GripVertical className="h-5 w-5" />}
                <span className="font-mono text-sm w-6">{index + 1}.</span>
              </div>
              <span className="flex-1">{item}</span>
              
              {!isAnswered && (
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => moveItem(index, Math.max(0, index - 1))}
                    disabled={index === 0}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => moveItem(index, Math.min(items.length - 1, index + 1))}
                    disabled={index === items.length - 1}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                </div>
              )}
              
              {isAnswered && (
                item === question.correctOrder[index] 
                  ? <CheckCircle className="h-5 w-5 text-green-500" />
                  : <XCircle className="h-5 w-5 text-red-500" />
              )}
            </div>
          ))}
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
                  <span className="font-medium text-green-700 dark:text-green-400">Perfect Order!</span>
                </>
              ) : (
                <span className="text-amber-600 dark:text-amber-400 font-medium">
                  Score: {result.pointsEarned}/{result.maxPoints} pts
                </span>
              )}
            </div>
            <div className="text-sm text-muted-foreground mb-2">
              Correct order: {question.correctOrder.join(' → ')}
            </div>
            <p className="text-sm text-muted-foreground">{question.explanation}</p>
          </div>
        )}

        {!isAnswered && (
          <Button onClick={handleSubmit} className="w-full">
            Submit Answer
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
