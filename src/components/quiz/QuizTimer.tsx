import { useState, useEffect, useCallback } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuizTimerProps {
  duration: number; // in seconds
  onTimeUp: () => void;
  isPaused?: boolean;
  showWarningAt?: number; // seconds remaining to show warning
}

export function QuizTimer({ 
  duration, 
  onTimeUp, 
  isPaused = false,
  showWarningAt = 60 
}: QuizTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(duration);
  const [isWarning, setIsWarning] = useState(false);

  const formatTime = useCallback((seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }, []);

  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPaused, onTimeUp]);

  useEffect(() => {
    setIsWarning(timeRemaining <= showWarningAt && timeRemaining > 0);
  }, [timeRemaining, showWarningAt]);

  const progressPercent = (timeRemaining / duration) * 100;

  return (
    <div className={cn(
      "flex items-center gap-2 px-3 py-2 rounded-lg transition-colors",
      isWarning ? "bg-red-100 dark:bg-red-900/30" : "bg-muted"
    )}>
      {isWarning ? (
        <AlertTriangle className={cn(
          "h-5 w-5",
          "text-red-600 dark:text-red-400",
          timeRemaining <= 10 && "animate-pulse"
        )} />
      ) : (
        <Clock className="h-5 w-5 text-muted-foreground" />
      )}
      
      <div className="flex-1 min-w-[60px]">
        <div className={cn(
          "font-mono font-bold text-lg tabular-nums",
          isWarning ? "text-red-600 dark:text-red-400" : "text-foreground",
          timeRemaining <= 10 && "animate-pulse"
        )}>
          {formatTime(timeRemaining)}
        </div>
        
        <div className="h-1 bg-muted-foreground/20 rounded-full overflow-hidden mt-1">
          <div 
            className={cn(
              "h-full transition-all duration-1000 rounded-full",
              isWarning ? "bg-red-500" : "bg-primary"
            )}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
