import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { CheckCircle, XCircle, HelpCircle, AlertTriangle } from 'lucide-react';
import type { ErrorIdentificationQuestion, QuestionResult } from '@/types/quiz';
import { cn } from '@/lib/utils';

interface ErrorIdentificationCardProps {
  question: ErrorIdentificationQuestion;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

interface UserAnswer {
  selectedWord: string;
  correction: string;
}

export function ErrorIdentificationCard({ question, onSubmit, isAnswered, result }: ErrorIdentificationCardProps) {
  const [selectedWord, setSelectedWord] = useState<string>('');
  const [correction, setCorrection] = useState<string>('');
  const [showHint, setShowHint] = useState(false);

  const words = question.sentence.split(/\s+/);

  const handleWordClick = (word: string) => {
    if (isAnswered) return;
    setSelectedWord(word === selectedWord ? '' : word);
  };

  const handleSubmit = () => {
    if (!selectedWord) return;

    const isWordCorrect = selectedWord.toLowerCase() === question.errorWord.toLowerCase();
    const isCorrectionCorrect = correction.toLowerCase().trim() === question.correction.toLowerCase().trim();
    const isCorrect = isWordCorrect && isCorrectionCorrect;
    
    // Partial credit: 50% for identifying error, 50% for correct correction
    let pointsEarned = 0;
    if (isWordCorrect) pointsEarned += question.points * 0.5;
    if (isCorrectionCorrect) pointsEarned += question.points * 0.5;
    pointsEarned = Math.round(pointsEarned);

    onSubmit({
      questionId: question.id,
      isCorrect,
      pointsEarned,
      maxPoints: question.points,
      userAnswer: { selectedWord, correction } as UserAnswer,
      partialScore: isCorrect ? 1 : (isWordCorrect || isCorrectionCorrect ? 0.5 : 0),
    });
  };

  const displayedAnswer = isAnswered ? (result?.userAnswer as UserAnswer) : { selectedWord, correction };

  const getWordStyle = (word: string) => {
    const isSelected = displayedAnswer?.selectedWord === word;
    const isError = word.toLowerCase() === question.errorWord.toLowerCase();

    if (!isAnswered) {
      return isSelected
        ? 'bg-red-200 dark:bg-red-800 border-red-400 line-through'
        : 'hover:bg-muted cursor-pointer';
    }

    if (isError && isSelected) return 'bg-green-200 dark:bg-green-800 border-green-500 line-through';
    if (isError && !isSelected) return 'bg-yellow-200 dark:bg-yellow-800 border-yellow-500 underline';
    if (!isError && isSelected) return 'bg-red-200 dark:bg-red-800 border-red-500';
    return '';
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            <CardTitle className="text-lg font-medium">Error Identification</CardTitle>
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

        {/* Sentence with clickable words */}
        <div className="p-4 bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground mb-3">
            Click on the word that contains an error:
          </p>
          <div className="flex flex-wrap gap-2">
            {words.map((word, index) => (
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
              </span>
            ))}
          </div>
        </div>

        {/* Correction input */}
        {(selectedWord || isAnswered) && (
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Correction for "{displayedAnswer?.selectedWord}":
            </label>
            <Input
              value={displayedAnswer?.correction || ''}
              onChange={(e) => setCorrection(e.target.value)}
              disabled={isAnswered}
              placeholder="Enter the correct word..."
              className={cn(
                isAnswered && displayedAnswer?.correction?.toLowerCase().trim() === question.correction.toLowerCase().trim()
                  && 'border-green-500 bg-green-50 dark:bg-green-950',
                isAnswered && displayedAnswer?.correction?.toLowerCase().trim() !== question.correction.toLowerCase().trim()
                  && 'border-red-500 bg-red-50 dark:bg-red-950'
              )}
            />
          </div>
        )}

        {isAnswered && result && (
          <div className={cn(
            'p-4 rounded-lg',
            result.isCorrect ? 'bg-green-50 dark:bg-green-950' : 'bg-amber-50 dark:bg-amber-950'
          )}>
            <div className="flex items-center gap-2 mb-2">
              {result.isCorrect ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="font-medium text-green-700 dark:text-green-400">Correct!</span>
                </>
              ) : (
                <span className="text-amber-600 dark:text-amber-400 font-medium">
                  Score: {result.pointsEarned}/{result.maxPoints} pts
                </span>
              )}
            </div>
            <div className="text-sm space-y-1 mb-2">
              <p><strong>Error word:</strong> {question.errorWord}</p>
              <p><strong>Correction:</strong> {question.correction}</p>
            </div>
            <p className="text-sm text-muted-foreground">{question.explanation}</p>
          </div>
        )}

        {!isAnswered && (
          <Button 
            onClick={handleSubmit} 
            className="w-full"
            disabled={!selectedWord}
          >
            Submit Answer
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
