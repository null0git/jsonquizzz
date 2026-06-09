import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Lightbulb, CheckCircle2, XCircle } from 'lucide-react';
import type { MatchingQuestion, QuestionResult } from '@/types/quiz';
import { cn } from '@/lib/utils';
import { MathText } from '@/components/MathText';

interface MatchingCardProps {
  question: MatchingQuestion;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function MatchingCard({ question, onSubmit, isAnswered, result }: MatchingCardProps) {
  const [showHint, setShowHint] = useState(false);
  const [userMatches, setUserMatches] = useState<Record<string, string>>({});

  const leftItems = useMemo(() => Object.keys(question.pairs), [question.pairs]);

  // Shuffle right items ONCE per question; map each to a stable letter
  const rightItems = useMemo(() => {
    const items = Object.values(question.pairs);
    return [...items].sort(() => Math.random() - 0.5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id]);

  const letterToItem = useMemo(() => {
    const map: Record<string, string> = {};
    rightItems.forEach((item, idx) => { map[LETTERS[idx]] = item; });
    return map;
  }, [rightItems]);

  const itemToLetter = useMemo(() => {
    const map: Record<string, string> = {};
    rightItems.forEach((item, idx) => { map[item] = LETTERS[idx]; });
    return map;
  }, [rightItems]);

  useEffect(() => {
    if (!isAnswered) {
      const initial: Record<string, string> = {};
      leftItems.forEach(item => { initial[item] = ''; });
      setUserMatches(initial);
    }
  }, [leftItems, isAnswered]);

  const usedLetters = useMemo(() => {
    const used = new Set<string>();
    Object.values(userMatches).forEach(item => {
      if (item) used.add(itemToLetter[item]);
    });
    return used;
  }, [userMatches, itemToLetter]);

  const handleSelectLetter = (leftItem: string, letter: string) => {
    const rightItem = letterToItem[letter];
    setUserMatches(prev => {
      const updated = { ...prev };
      // If this letter was used elsewhere, unassign it
      const prevOwner = Object.keys(updated).find(k => k !== leftItem && updated[k] === rightItem);
      if (prevOwner) updated[prevOwner] = '';
      updated[leftItem] = rightItem;
      return updated;
    });
  };

  const allMatched = useMemo(
    () => leftItems.every(item => userMatches[item] && userMatches[item] !== ''),
    [leftItems, userMatches],
  );

  const handleSubmit = () => {
    if (!allMatched) return;
    const isCorrect = leftItems.every(l => userMatches[l] === question.pairs[l]);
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

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-lg font-medium leading-relaxed">
            <MathText text={question.question} />
          </CardTitle>
          <span className="text-sm text-muted-foreground whitespace-nowrap">{question.points} pts</span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Select the letter from <b>Column B</b> that matches each item in <b>Column A</b>.
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {question.hint && !isAnswered && (
          <Button variant="ghost" size="sm" onClick={() => setShowHint(!showHint)} className="text-muted-foreground">
            <Lightbulb className="h-4 w-4 mr-2" />
            {showHint ? 'Hide Hint' : 'Show Hint'}
          </Button>
        )}
        {showHint && question.hint && !isAnswered && (
          <div className="p-3 bg-accent rounded-lg text-sm">💡 <MathText text={question.hint} /></div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Column A — Items with dropdown */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground bg-muted/50 px-3 py-2 rounded-t-md border-b-2 border-primary">
              Column A
            </div>
            <div className="space-y-2">
              {leftItems.map((leftItem, idx) => {
                const status = getMatchStatus(leftItem);
                const currentItem = isAnswered
                  ? (result?.userAnswer as Record<string, string>)?.[leftItem]
                  : userMatches[leftItem];
                const currentLetter = currentItem ? itemToLetter[currentItem] : '';
                const correctLetter = itemToLetter[question.pairs[leftItem]];

                return (
                  <div
                    key={leftItem}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg border transition-all',
                      status === 'correct' && 'bg-green-50 border-green-400 dark:bg-green-950/40 dark:border-green-700',
                      status === 'incorrect' && 'bg-red-50 border-red-400 dark:bg-red-950/40 dark:border-red-700',
                      !status && 'bg-card hover:border-primary/50',
                    )}
                  >
                    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary text-sm font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <div className="flex-1 text-sm font-medium min-w-0">
                      <MathText text={leftItem} />
                    </div>
                    {isAnswered ? (
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            'inline-flex items-center justify-center w-10 h-10 rounded-md border-2 font-bold',
                            status === 'correct' && 'bg-green-500 text-white border-green-600',
                            status === 'incorrect' && 'bg-red-500 text-white border-red-600',
                          )}
                        >
                          {currentLetter || '—'}
                        </span>
                        {status === 'correct' && <CheckCircle2 className="h-5 w-5 text-green-600" />}
                        {status === 'incorrect' && (
                          <div className="flex items-center gap-1">
                            <XCircle className="h-5 w-5 text-red-600" />
                            <span className="text-xs font-bold text-green-600">→ {correctLetter}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <Select value={currentLetter} onValueChange={(v) => handleSelectLetter(leftItem, v)}>
                        <SelectTrigger className="w-20 font-bold text-base">
                          <SelectValue placeholder="—" />
                        </SelectTrigger>
                        <SelectContent>
                          {rightItems.map((_, i) => {
                            const letter = LETTERS[i];
                            const isUsed = usedLetters.has(letter) && letter !== currentLetter;
                            return (
                              <SelectItem
                                key={letter}
                                value={letter}
                                className={cn('font-bold', isUsed && 'opacity-40')}
                              >
                                {letter}{isUsed ? ' (used)' : ''}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Column B — Options labeled A, B, C... */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground bg-muted/50 px-3 py-2 rounded-t-md border-b-2 border-primary">
              Column B
            </div>
            <div className="space-y-2">
              {rightItems.map((item, idx) => {
                const letter = LETTERS[idx];
                const isUsed = !isAnswered && usedLetters.has(letter);
                return (
                  <div
                    key={letter}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg border transition-all',
                      isUsed ? 'bg-muted/40 border-muted opacity-50' : 'bg-card border-border',
                    )}
                  >
                    <span
                      className={cn(
                        'flex-shrink-0 w-8 h-8 rounded-md font-bold flex items-center justify-center border-2',
                        isUsed ? 'bg-muted text-muted-foreground border-muted-foreground/30' : 'bg-primary text-primary-foreground border-primary',
                      )}
                    >
                      {letter}
                    </span>
                    <div className="flex-1 text-sm min-w-0">
                      <MathText text={item} />
                    </div>
                    {isUsed && <span className="text-[10px] uppercase text-muted-foreground">used</span>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {!isAnswered && (
          <Button onClick={handleSubmit} disabled={!allMatched} className="w-full">
            Submit All Matches
          </Button>
        )}

        {isAnswered && (
          <div className="space-y-3 mt-4">
            <div
              className={cn(
                'flex items-center gap-2 p-3 rounded-lg',
                result?.isCorrect
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                  : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
              )}
            >
              {result?.isCorrect ? (
                <><CheckCircle2 className="h-5 w-5" /><span className="font-medium">All matches correct!</span></>
              ) : (
                <><XCircle className="h-5 w-5" /><span className="font-medium">Some matches are incorrect</span></>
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
