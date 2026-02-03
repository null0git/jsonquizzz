import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, HelpCircle, Highlighter } from 'lucide-react';
import type { HighlightWordQuestion, QuestionResult } from '@/types/quiz';
import { cn } from '@/lib/utils';

interface HighlightWordCardProps {
  question: HighlightWordQuestion;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

export function HighlightWordCard({ question, onSubmit, isAnswered, result }: HighlightWordCardProps) {
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);

  const handleWordClick = (word: string) => {
    if (isAnswered) return;
    
    setSelectedWords(prev => 
      prev.includes(word)
        ? prev.filter(w => w !== word)
        : [...prev, word]
    );
  };

  const handleSubmit = () => {
    if (selectedWords.length === 0) return;

    const correctSet = new Set(question.correctWords);
    const selectedSet = new Set(selectedWords);
    
    let correctSelections = 0;
    let incorrectSelections = 0;
    
    selectedWords.forEach(word => {
      if (correctSet.has(word)) {
        correctSelections++;
      } else {
        incorrectSelections++;
      }
    });

    const isCorrect = correctSelections === question.correctWords.length && incorrectSelections === 0;
    const partialScore = Math.max(0, (correctSelections - incorrectSelections) / question.correctWords.length);
    const pointsEarned = isCorrect ? question.points : Math.round(partialScore * question.points);

    onSubmit({
      questionId: question.id,
      isCorrect,
      pointsEarned,
      maxPoints: question.points,
      userAnswer: selectedWords,
      partialScore,
    });
  };

  const displayedWords = isAnswered 
    ? (result?.userAnswer as string[]) 
    : selectedWords;

  const getWordStyle = (word: string) => {
    const isSelected = displayedWords?.includes(word);
    const isCorrect = question.correctWords.includes(word);

    if (!isAnswered) {
      return isSelected
        ? 'bg-yellow-200 dark:bg-yellow-800 border-yellow-400'
        : 'hover:bg-muted/50 cursor-pointer';
    }

    if (isCorrect && isSelected) return 'bg-green-200 dark:bg-green-800 border-green-500';
    if (isCorrect && !isSelected) return 'bg-green-100 dark:bg-green-900/50 border-green-300 border-dashed';
    if (!isCorrect && isSelected) return 'bg-red-200 dark:bg-red-800 border-red-500';
    return '';
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2">
            <Highlighter className="h-5 w-5 text-yellow-500" />
            <CardTitle className="text-lg font-medium">Highlight Correct Words</CardTitle>
          </div>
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
            💡 {question.hint}
          </div>
        )}

        <p className="text-lg font-medium">{question.question}</p>

        <div className="p-4 bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground mb-3">
            Click on the correct word(s):
          </p>
          <div className="flex flex-wrap gap-2">
            {question.words.map((word, index) => (
              <span
                key={index}
                onClick={() => handleWordClick(word)}
                className={cn(
                  'px-3 py-2 rounded-lg border-2 transition-all select-none',
                  getWordStyle(word),
                  !isAnswered && 'cursor-pointer'
                )}
              >
                {word}
                {isAnswered && question.correctWords.includes(word) && displayedWords?.includes(word) && (
                  <CheckCircle className="inline-block ml-1 h-4 w-4 text-green-600" />
                )}
                {isAnswered && !question.correctWords.includes(word) && displayedWords?.includes(word) && (
                  <XCircle className="inline-block ml-1 h-4 w-4 text-red-600" />
                )}
              </span>
            ))}
          </div>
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
              Correct words: {question.correctWords.join(', ')}
            </div>
            <p className="text-sm text-muted-foreground">{question.explanation}</p>
          </div>
        )}

        {!isAnswered && (
          <Button 
            onClick={handleSubmit} 
            className="w-full"
            disabled={selectedWords.length === 0}
          >
            Submit Answer
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
