import { useState, useCallback, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, CheckCircle2, XCircle } from 'lucide-react';
import type { CrosswordQuestion, QuestionResult, CrosswordClue } from '@/types/quiz';
import { cn } from '@/lib/utils';

interface CrosswordCardProps {
  question: CrosswordQuestion;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

interface Cell {
  letter: string;
  isBlocked: boolean;
  clueIds: string[];
  number?: number;
}

export function CrosswordCard({ question, onSubmit, isAnswered, result }: CrosswordCardProps) {
  const [showHint, setShowHint] = useState(false);
  const [grid, setGrid] = useState<Cell[][]>(() => initializeGrid());
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [selectedClue, setSelectedClue] = useState<CrosswordClue | null>(null);
  const [direction, setDirection] = useState<'across' | 'down'>('across');
  const inputRefs = useRef<Map<string, HTMLInputElement>>(new Map());

  function initializeGrid(): Cell[][] {
    const newGrid: Cell[][] = Array.from({ length: question.gridSize }, () =>
      Array.from({ length: question.gridSize }, () => ({
        letter: '',
        isBlocked: true,
        clueIds: [],
      }))
    );

    // Mark cells that are part of clues
    question.clues.forEach((clue) => {
      for (let i = 0; i < clue.answer.length; i++) {
        const row = clue.direction === 'across' ? clue.startRow : clue.startRow + i;
        const col = clue.direction === 'across' ? clue.startCol + i : clue.startCol;
        
        if (row < question.gridSize && col < question.gridSize) {
          newGrid[row][col].isBlocked = false;
          newGrid[row][col].clueIds.push(clue.id);
          
          // Add number to starting cell
          if (i === 0) {
            newGrid[row][col].number = parseInt(clue.id.replace(/\D/g, '')) || 1;
          }
        }
      }
    });

    return newGrid;
  }

  const handleCellChange = useCallback((row: number, col: number, value: string) => {
    if (isAnswered || grid[row][col].isBlocked) return;
    
    const letter = value.slice(-1).toUpperCase();
    
    setGrid(prev => {
      const newGrid = prev.map(r => r.map(c => ({ ...c })));
      newGrid[row][col].letter = letter;
      return newGrid;
    });

    // Move to next cell
    if (letter && selectedClue) {
      const nextRow = selectedClue.direction === 'across' ? row : row + 1;
      const nextCol = selectedClue.direction === 'across' ? col + 1 : col;
      
      if (nextRow < question.gridSize && nextCol < question.gridSize && !grid[nextRow][nextCol].isBlocked) {
        setSelectedCell({ row: nextRow, col: nextCol });
        const key = `${nextRow}-${nextCol}`;
        inputRefs.current.get(key)?.focus();
      }
    }
  }, [isAnswered, grid, selectedClue, question.gridSize]);

  const handleCellClick = (row: number, col: number) => {
    if (grid[row][col].isBlocked) return;
    
    if (selectedCell?.row === row && selectedCell?.col === col) {
      // Toggle direction on same cell click
      setDirection(prev => prev === 'across' ? 'down' : 'across');
    }
    
    setSelectedCell({ row, col });
    
    // Find clue for this cell
    const clue = question.clues.find(c => 
      (c.startRow === row && c.startCol === col) ||
      grid[row][col].clueIds.includes(c.id)
    );
    if (clue) setSelectedClue(clue);
  };

  const handleKeyDown = (e: React.KeyboardEvent, row: number, col: number) => {
    if (isAnswered) return;
    
    let nextRow = row;
    let nextCol = col;
    
    switch (e.key) {
      case 'ArrowUp':
        nextRow = Math.max(0, row - 1);
        break;
      case 'ArrowDown':
        nextRow = Math.min(question.gridSize - 1, row + 1);
        break;
      case 'ArrowLeft':
        nextCol = Math.max(0, col - 1);
        break;
      case 'ArrowRight':
        nextCol = Math.min(question.gridSize - 1, col + 1);
        break;
      case 'Backspace':
        if (!grid[row][col].letter) {
          const prevRow = direction === 'across' ? row : Math.max(0, row - 1);
          const prevCol = direction === 'across' ? Math.max(0, col - 1) : col;
          setSelectedCell({ row: prevRow, col: prevCol });
          inputRefs.current.get(`${prevRow}-${prevCol}`)?.focus();
        }
        return;
      default:
        return;
    }
    
    if (!grid[nextRow][nextCol].isBlocked) {
      setSelectedCell({ row: nextRow, col: nextCol });
      inputRefs.current.get(`${nextRow}-${nextCol}`)?.focus();
    }
  };

  const handleSubmit = () => {
    let correctCount = 0;
    let totalLetters = 0;
    
    question.clues.forEach((clue) => {
      for (let i = 0; i < clue.answer.length; i++) {
        const row = clue.direction === 'across' ? clue.startRow : clue.startRow + i;
        const col = clue.direction === 'across' ? clue.startCol + i : clue.startCol;
        
        if (row < question.gridSize && col < question.gridSize) {
          totalLetters++;
          if (grid[row][col].letter.toUpperCase() === clue.answer[i].toUpperCase()) {
            correctCount++;
          }
        }
      }
    });

    const isCorrect = correctCount === totalLetters;
    const partialScore = totalLetters > 0 ? correctCount / totalLetters : 0;
    const pointsEarned = Math.round(question.points * partialScore);

    onSubmit({
      questionId: question.id,
      isCorrect,
      pointsEarned,
      maxPoints: question.points,
      userAnswer: grid.map(row => row.map(cell => cell.letter)),
      partialScore,
    });
  };

  const acrossClues = question.clues.filter(c => c.direction === 'across');
  const downClues = question.clues.filter(c => c.direction === 'down');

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
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Grid */}
          <div className="flex-shrink-0">
            <div 
              className="grid gap-px bg-border p-1 rounded-lg"
              style={{ 
                gridTemplateColumns: `repeat(${question.gridSize}, minmax(0, 1fr))`,
                width: `${question.gridSize * 36}px`
              }}
            >
              {grid.map((row, rowIdx) =>
                row.map((cell, colIdx) => (
                  <div
                    key={`${rowIdx}-${colIdx}`}
                    className={cn(
                      "relative w-8 h-8 flex items-center justify-center",
                      cell.isBlocked ? "bg-muted-foreground/20" : "bg-background",
                      selectedCell?.row === rowIdx && selectedCell?.col === colIdx && "ring-2 ring-primary",
                      isAnswered && !cell.isBlocked && (
                        question.clues.some(clue => {
                          const idx = clue.direction === 'across' 
                            ? colIdx - clue.startCol 
                            : rowIdx - clue.startRow;
                          return idx >= 0 && idx < clue.answer.length &&
                            clue.answer[idx].toUpperCase() === cell.letter.toUpperCase() &&
                            ((clue.direction === 'across' && rowIdx === clue.startRow) ||
                             (clue.direction === 'down' && colIdx === clue.startCol));
                        }) ? "bg-green-100 dark:bg-green-900/30" : cell.letter ? "bg-red-100 dark:bg-red-900/30" : ""
                      )
                    )}
                  >
                    {cell.number && (
                      <span className="absolute top-0 left-0.5 text-[8px] font-semibold text-muted-foreground">
                        {cell.number}
                      </span>
                    )}
                    {!cell.isBlocked && (
                      <input
                        ref={(el) => {
                          if (el) inputRefs.current.set(`${rowIdx}-${colIdx}`, el);
                        }}
                        type="text"
                        value={cell.letter}
                        onChange={(e) => handleCellChange(rowIdx, colIdx, e.target.value)}
                        onClick={() => handleCellClick(rowIdx, colIdx)}
                        onKeyDown={(e) => handleKeyDown(e, rowIdx, colIdx)}
                        disabled={isAnswered}
                        className="w-full h-full text-center font-bold text-sm uppercase bg-transparent outline-none"
                        maxLength={1}
                        aria-label={`Row ${rowIdx + 1}, Column ${colIdx + 1}`}
                      />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Clues */}
          <div className="flex-1 grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-semibold mb-2">Across</h4>
              <ul className="space-y-1">
                {acrossClues.map((clue) => (
                  <li 
                    key={clue.id}
                    className={cn(
                      "cursor-pointer hover:bg-muted p-1 rounded",
                      selectedClue?.id === clue.id && "bg-muted"
                    )}
                    onClick={() => {
                      setSelectedClue(clue);
                      setDirection('across');
                      setSelectedCell({ row: clue.startRow, col: clue.startCol });
                    }}
                  >
                    <span className="font-medium">{clue.id.replace(/\D/g, '')}.</span> {clue.clue}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Down</h4>
              <ul className="space-y-1">
                {downClues.map((clue) => (
                  <li 
                    key={clue.id}
                    className={cn(
                      "cursor-pointer hover:bg-muted p-1 rounded",
                      selectedClue?.id === clue.id && "bg-muted"
                    )}
                    onClick={() => {
                      setSelectedClue(clue);
                      setDirection('down');
                      setSelectedCell({ row: clue.startRow, col: clue.startCol });
                    }}
                  >
                    <span className="font-medium">{clue.id.replace(/\D/g, '')}.</span> {clue.clue}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {!isAnswered && (
          <Button onClick={handleSubmit} className="w-full">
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
                {result.isCorrect ? "Perfect!" : `Score: ${result.pointsEarned}/${result.maxPoints} points`}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{question.explanation}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
