import { useEffect, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'jq-eliminator-enabled';
const EVENT = 'jq-eliminator-change';

/** Global on/off toggle for the answer eliminator (persisted, synced across cards). */
export function useEliminatorEnabled() {
  const [enabled, setEnabled] = useState(() => {
    try { return localStorage.getItem(STORAGE_KEY) === '1'; } catch { return false; }
  });
  useEffect(() => {
    const sync = () => {
      try { setEnabled(localStorage.getItem(STORAGE_KEY) === '1'); } catch { /* noop */ }
    };
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  const toggle = useCallback(() => {
    const next = !enabled;
    try { localStorage.setItem(STORAGE_KEY, next ? '1' : '0'); } catch { /* noop */ }
    setEnabled(next);
    window.dispatchEvent(new Event(EVENT));
  }, [enabled]);
  return { enabled, toggle };
}

/** Per-question set of eliminated option indexes. Resets when the question changes. */
export function useEliminated(questionId: string) {
  const [eliminated, setEliminated] = useState<Set<number>>(new Set());
  useEffect(() => { setEliminated(new Set()); }, [questionId]);
  const toggle = (i: number) =>
    setEliminated(prev => {
      const n = new Set(prev);
      n.has(i) ? n.delete(i) : n.add(i);
      return n;
    });
  const restore = (i: number) =>
    setEliminated(prev => {
      if (!prev.has(i)) return prev;
      const n = new Set(prev); n.delete(i); return n;
    });
  return { eliminated, toggle, restore };
}

export function EliminatorToggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      title={enabled ? 'Turn off answer eliminator' : 'Turn on answer eliminator'}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-semibold transition-colors',
        enabled ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:text-foreground',
      )}
    >
      <span className="line-through decoration-2">ABC</span>
      <span className="hidden sm:inline">Eliminate</span>
    </button>
  );
}

export function EliminateButton({ letter, eliminated, onClick }: { letter: string; eliminated: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      aria-label={eliminated ? `Undo eliminate choice ${letter}` : `Eliminate choice ${letter}`}
      className={cn(
        'flex-shrink-0 self-center rounded-full border text-xs font-semibold transition-colors',
        eliminated
          ? 'px-2 h-7 border-primary text-primary underline hover:bg-primary/10'
          : 'relative h-7 w-7 border-muted-foreground/60 text-muted-foreground hover:border-foreground hover:text-foreground',
      )}
    >
      {eliminated ? 'Undo' : (
        <>
          {letter}
          <span aria-hidden className="absolute left-[-3px] right-[-3px] top-1/2 h-[1.5px] bg-current" />
        </>
      )}
    </button>
  );
}
