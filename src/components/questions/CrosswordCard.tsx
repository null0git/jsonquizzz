import { useState, useCallback, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Lightbulb, CheckCircle2, XCircle, Keyboard, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import type { CrosswordQuestion, QuestionResult, CrosswordClue } from '@/types/quiz';
import { cn } from '@/lib/utils';
import { MathText } from '@/components/MathText';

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
  correctLetter?: string;
}

export function CrosswordCard({ question, onSubmit, isAnswered, result }: CrosswordCardProps) {
  const [showHint, setShowHint] = useState(false);
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);
  const [grid, setGrid] = useState<Cell[][]>(() => initializeGrid());
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [selectedClue, setSelectedClue] = useState<CrosswordClue | null>(null);
  const [direction, setDirection] = useState<'across' | 'down'>('across');
  const inputRefs = useRef<Map<string, HTMLInputElement>>(new Map());
  const gridRef = useRef<HTMLDivElement>(null);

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
          newGrid[row][col].correctLetter = clue.answer[i].toUpperCase();
          
          // Add number to starting cell
          if (i === 0) {
            newGrid[row][col].number = parseInt(clue.id.replace(/\D/g, '')) || 1;
          }
        }
      }
    });

    return newGrid;
  }

  // Focus first cell on mount
  useEffect(() => {
    const firstClue = question.clues[0];
    if (firstClue) {
      setSelectedClue(firstClue);
      setSelectedCell({ row: firstClue.startRow, col: firstClue.startCol });
      setDirection(firstClue.direction);
      setTimeout(() => {
        inputRefs.current.get(`${firstClue.startRow}-${firstClue.startCol}`)?.focus();
      }, 100);
    }
  }, [question.clues]);

  const findNextEditableCell = useCallback((
    startRow: number, 
    startCol: number, 
    dir: 'up' | 'down' | 'left' | 'right'
  ): { row: number; col: number } | null => {
    let row = startRow;
    let col = startCol;
    
    const step = () => {
      switch (dir) {
        case 'up': row--; break;
        case 'down': row++; break;
        case 'left': col--; break;
        case 'right': col++; break;
      }
    };
    
    step();
    while (row >= 0 && row < question.gridSize && col >= 0 && col < question.gridSize) {
      if (!grid[row][col].isBlocked) {
        return { row, col };
      }
      step();
    }
    return null;
  }, [grid, question.gridSize]);

  const moveToNextCellInClue = useCallback((row: number, col: number, forward: boolean = true) => {
    if (!selectedClue) return;
    
    const nextRow = selectedClue.direction === 'across' ? row : forward ? row + 1 : row - 1;
    const nextCol = selectedClue.direction === 'across' ? (forward ? col + 1 : col - 1) : col;
    
    if (nextRow >= 0 && nextRow < question.gridSize && 
        nextCol >= 0 && nextCol < question.gridSize && 
        !grid[nextRow][nextCol].isBlocked) {
      setSelectedCell({ row: nextRow, col: nextCol });
      inputRefs.current.get(`${nextRow}-${nextCol}`)?.focus();
    }
  }, [selectedClue, question.gridSize, grid]);

  const handleCellChange = useCallback((row: number, col: number, value: string) => {
    if (isAnswered || grid[row][col].isBlocked) return;
    
    const letter = value.slice(-1).toUpperCase();
    
    setGrid(prev => {
      const newGrid = prev.map(r => r.map(c => ({ ...c })));
      newGrid[row][col].letter = letter;
      return newGrid;
    });

    // Move to next cell in the current clue direction
    if (letter) {
      moveToNextCellInClue(row, col, true);
    }
  }, [isAnswered, grid, moveToNextCellInClue]);

  const handleCellClick = (row: number, col: number) => {
    if (grid[row][col].isBlocked) return;
    
    if (selectedCell?.row === row && selectedCell?.col === col) {
      // Toggle direction on same cell click
      const newDirection = direction === 'across' ? 'down' : 'across';
      setDirection(newDirection);
      
      // Find clue for new direction
      const clue = question.clues.find(c => 
        c.direction === newDirection && grid[row][col].clueIds.includes(c.id)
      );
      if (clue) setSelectedClue(clue);
    } else {
      // Find clue for this cell
      const clue = question.clues.find(c => 
        c.direction === direction && grid[row][col].clueIds.includes(c.id)
      ) || question.clues.find(c => grid[row][col].clueIds.includes(c.id));
      
      if (clue) {
        setSelectedClue(clue);
        setDirection(clue.direction);
      }
    }
    
    setSelectedCell({ row, col });
    inputRefs.current.get(`${row}-${col}`)?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent, row: number, col: number) => {
    if (isAnswered) return;
    
    switch (e.key) {
      case 'ArrowUp': {
        e.preventDefault();
        const next = findNextEditableCell(row, col, 'up');
        if (next) {
          setSelectedCell(next);
          inputRefs.current.get(`${next.row}-${next.col}`)?.focus();
        }
        break;
      }
      case 'ArrowDown': {
        e.preventDefault();
        const next = findNextEditableCell(row, col, 'down');
        if (next) {
          setSelectedCell(next);
          inputRefs.current.get(`${next.row}-${next.col}`)?.focus();
        }
        break;
      }
      case 'ArrowLeft': {
        e.preventDefault();
        const next = findNextEditableCell(row, col, 'left');
        if (next) {
          setSelectedCell(next);
          inputRefs.current.get(`${next.row}-${next.col}`)?.focus();
        }
        break;
      }
      case 'ArrowRight': {
        e.preventDefault();
        const next = findNextEditableCell(row, col, 'right');
        if (next) {
          setSelectedCell(next);
          inputRefs.current.get(`${next.row}-${next.col}`)?.focus();
        }
        break;
      }
      case 'Backspace': {
        if (!grid[row][col].letter) {
          e.preventDefault();
          moveToNextCellInClue(row, col, false);
        }
        break;
      }
      case 'Delete': {
        e.preventDefault();
        setGrid(prev => {
          const newGrid = prev.map(r => r.map(c => ({ ...c })));
          newGrid[row][col].letter = '';
          return newGrid;
        });
        break;
      }
      case 'Tab': {
        e.preventDefault();
        // Move to next clue
        const currentIndex = question.clues.findIndex(c => c.id === selectedClue?.id);
        const nextIndex = e.shiftKey 
          ? (currentIndex - 1 + question.clues.length) % question.clues.length
          : (currentIndex + 1) % question.clues.length;
        const nextClue = question.clues[nextIndex];
        if (nextClue) {
          setSelectedClue(nextClue);
          setDirection(nextClue.direction);
          setSelectedCell({ row: nextClue.startRow, col: nextClue.startCol });
          inputRefs.current.get(`${nextClue.startRow}-${nextClue.startCol}`)?.focus();
        }
        break;
      }
      case ' ': {
        e.preventDefault();
        // Toggle direction
        const newDirection = direction === 'across' ? 'down' : 'across';
        setDirection(newDirection);
        const clue = question.clues.find(c => 
          c.direction === newDirection && grid[row][col].clueIds.includes(c.id)
        );
        if (clue) setSelectedClue(clue);
        break;
      }
      case 'Enter': {
        e.preventDefault();
        // Move to next clue
        const currentIndex = question.clues.findIndex(c => c.id === selectedClue?.id);
        const nextIndex = (currentIndex + 1) % question.clues.length;
        const nextClue = question.clues[nextIndex];
        if (nextClue) {
          setSelectedClue(nextClue);
          setDirection(nextClue.direction);
          setSelectedCell({ row: nextClue.startRow, col: nextClue.startCol });
          inputRefs.current.get(`${nextClue.startRow}-${nextClue.startCol}`)?.focus();
        }
        break;
      }
      case 'Home': {
        e.preventDefault();
        if (selectedClue) {
          setSelectedCell({ row: selectedClue.startRow, col: selectedClue.startCol });
          inputRefs.current.get(`${selectedClue.startRow}-${selectedClue.startCol}`)?.focus();
        }
        break;
      }
      case 'End': {
        e.preventDefault();
        if (selectedClue) {
          const endRow = selectedClue.direction === 'across' 
            ? selectedClue.startRow 
            : selectedClue.startRow + selectedClue.answer.length - 1;
          const endCol = selectedClue.direction === 'across' 
            ? selectedClue.startCol + selectedClue.answer.length - 1 
            : selectedClue.startCol;
          setSelectedCell({ row: endRow, col: endCol });
          inputRefs.current.get(`${endRow}-${endCol}`)?.focus();
        }
        break;
      }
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

  // Calculate highlighted cells for current clue
  const highlightedCells = new Set<string>();
  if (selectedClue) {
    for (let i = 0; i < selectedClue.answer.length; i++) {
      const row = selectedClue.direction === 'across' ? selectedClue.startRow : selectedClue.startRow + i;
      const col = selectedClue.direction === 'across' ? selectedClue.startCol + i : selectedClue.startCol;
      highlightedCells.add(`${row}-${col}`);
    }
  }

  return (
    <Card className={cn(
      "transition-all duration-300",
      isAnswered && result?.isCorrect && "ring-2 ring-green-500",
      isAnswered && !result?.isCorrect && "ring-2 ring-red-500"
    )}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg"><MathText text={question.question} /></CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{question.points} points</Badge>
              <Badge variant="secondary" className="gap-1">
                <Keyboard className="h-3 w-3" />
                Keyboard enabled
              </Badge>
            </div>
          </div>
          <div className="flex gap-2">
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
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowKeyboardHelp(!showKeyboardHelp)}
            >
              <Keyboard className="h-4 w-4" />
            </Button>
          </div>
        </div>
        {showHint && question.hint && (
          <p className="text-sm text-muted-foreground bg-muted p-2 rounded mt-2">
            💡 {question.hint}
          </p>
        )}
        {showKeyboardHelp && (
          <Alert className="mt-2">
            <Keyboard className="h-4 w-4" />
            <AlertDescription>
              <div className="grid grid-cols-2 gap-2 text-xs mt-1">
                <div className="flex items-center gap-1">
                  <kbd className="px-1 border rounded">↑↓←→</kbd> Navigate cells
                </div>
                <div className="flex items-center gap-1">
                  <kbd className="px-1 border rounded">Tab</kbd> Next clue
                </div>
                <div className="flex items-center gap-1">
                  <kbd className="px-1 border rounded">Space</kbd> Toggle direction
                </div>
                <div className="flex items-center gap-1">
                  <kbd className="px-1 border rounded">Enter</kbd> Next clue
                </div>
                <div className="flex items-center gap-1">
                  <kbd className="px-1 border rounded">Home</kbd> Start of clue
                </div>
                <div className="flex items-center gap-1">
                  <kbd className="px-1 border rounded">End</kbd> End of clue
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Grid */}
          <div className="flex-shrink-0" ref={gridRef}>
            <div 
              className="grid gap-px bg-border p-1 rounded-lg"
              style={{ 
                gridTemplateColumns: `repeat(${question.gridSize}, minmax(0, 1fr))`,
                width: `${question.gridSize * 36}px`
              }}
              role="grid"
              aria-label="Crossword puzzle grid"
            >
              {grid.map((row, rowIdx) =>
                row.map((cell, colIdx) => {
                  const key = `${rowIdx}-${colIdx}`;
                  const isSelected = selectedCell?.row === rowIdx && selectedCell?.col === colIdx;
                  const isHighlighted = highlightedCells.has(key);
                  const isCorrectCell = isAnswered && cell.letter.toUpperCase() === cell.correctLetter;
                  const isIncorrectCell = isAnswered && cell.letter && cell.letter.toUpperCase() !== cell.correctLetter;
                  
                  return (
                    <div
                      key={key}
                      className={cn(
                        "relative w-8 h-8 flex items-center justify-center transition-colors",
                        cell.isBlocked ? "bg-muted-foreground/20" : "bg-background",
                        isHighlighted && !isSelected && !isAnswered && "bg-primary/10",
                        isSelected && "ring-2 ring-primary bg-primary/20",
                        isCorrectCell && "bg-green-100 dark:bg-green-900/30",
                        isIncorrectCell && "bg-red-100 dark:bg-red-900/30"
                      )}
                      role="gridcell"
                      aria-label={cell.isBlocked ? "Blocked cell" : `Row ${rowIdx + 1}, Column ${colIdx + 1}${cell.number ? `, Clue ${cell.number}` : ''}`}
                    >
                      {cell.number && (
                        <span className="absolute top-0 left-0.5 text-[8px] font-semibold text-muted-foreground">
                          {cell.number}
                        </span>
                      )}
                      {!cell.isBlocked && (
                        <input
                          ref={(el) => {
                            if (el) inputRefs.current.set(key, el);
                          }}
                          type="text"
                          value={cell.letter}
                          onChange={(e) => handleCellChange(rowIdx, colIdx, e.target.value)}
                          onClick={() => handleCellClick(rowIdx, colIdx)}
                          onKeyDown={(e) => handleKeyDown(e, rowIdx, colIdx)}
                          disabled={isAnswered}
                          className="w-full h-full text-center font-bold text-sm uppercase bg-transparent outline-none cursor-pointer"
                          maxLength={2}
                          aria-label={`Cell at row ${rowIdx + 1}, column ${colIdx + 1}`}
                          autoComplete="off"
                          autoCorrect="off"
                          autoCapitalize="characters"
                          spellCheck={false}
                        />
                      )}
                      {/* Show correct letter overlay when answered incorrectly */}
                      {isIncorrectCell && cell.correctLetter && (
                        <span className="absolute bottom-0 right-0.5 text-[8px] text-green-600 dark:text-green-400">
                          {cell.correctLetter}
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
            
            {/* Direction indicator */}
            <div className="flex items-center justify-center gap-2 mt-2 text-xs text-muted-foreground">
              <span>Direction:</span>
              <Badge variant={direction === 'across' ? 'default' : 'outline'} className="gap-1">
                <ArrowRight className="h-3 w-3" />
                Across
              </Badge>
              <Badge variant={direction === 'down' ? 'default' : 'outline'} className="gap-1">
                <ArrowDown className="h-3 w-3" />
                Down
              </Badge>
            </div>
          </div>

          {/* Clues */}
          <div className="flex-1 grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <ArrowRight className="h-4 w-4" />
                Across
              </h4>
              <ul className="space-y-1">
                {acrossClues.map((clue) => (
                  <li 
                    key={clue.id}
                    className={cn(
                      "cursor-pointer hover:bg-muted p-1.5 rounded transition-colors",
                      selectedClue?.id === clue.id && "bg-primary/10 border-l-2 border-primary"
                    )}
                    onClick={() => {
                      setSelectedClue(clue);
                      setDirection('across');
                      setSelectedCell({ row: clue.startRow, col: clue.startCol });
                      inputRefs.current.get(`${clue.startRow}-${clue.startCol}`)?.focus();
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setSelectedClue(clue);
                        setDirection('across');
                        setSelectedCell({ row: clue.startRow, col: clue.startCol });
                        inputRefs.current.get(`${clue.startRow}-${clue.startCol}`)?.focus();
                      }
                    }}
                  >
                    <span className="font-medium">{clue.id.replace(/\D/g, '')}.</span> <MathText text={clue.clue} />
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <ArrowDown className="h-4 w-4" />
                Down
              </h4>
              <ul className="space-y-1">
                {downClues.map((clue) => (
                  <li 
                    key={clue.id}
                    className={cn(
                      "cursor-pointer hover:bg-muted p-1.5 rounded transition-colors",
                      selectedClue?.id === clue.id && "bg-primary/10 border-l-2 border-primary"
                    )}
                    onClick={() => {
                      setSelectedClue(clue);
                      setDirection('down');
                      setSelectedCell({ row: clue.startRow, col: clue.startCol });
                      inputRefs.current.get(`${clue.startRow}-${clue.startCol}`)?.focus();
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setSelectedClue(clue);
                        setDirection('down');
                        setSelectedCell({ row: clue.startRow, col: clue.startCol });
                        inputRefs.current.get(`${clue.startRow}-${clue.startCol}`)?.focus();
                      }
                    }}
                  >
                    <span className="font-medium">{clue.id.replace(/\D/g, '')}.</span> <MathText text={clue.clue} />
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
            {result.partialScore !== undefined && result.partialScore < 1 && (
              <p className="text-sm text-muted-foreground mb-2">
                Accuracy: {Math.round(result.partialScore * 100)}% • Incorrect letters are shown in small text
              </p>
            )}
            <p className="text-sm text-muted-foreground"><MathText text={question.explanation} /></p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
