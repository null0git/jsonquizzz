import { Button } from '@/components/ui/button';
import type { Section, QuestionResult } from '@/types/quiz';

interface EmbedNavigationProps {
  sections: Section[];
  results: Map<string, QuestionResult>;
  sectionIndex: number;
  questionIndex: number;
  onNavigate: (section: number, question: number) => void;
}

export function EmbedNavigation({ sections, results, sectionIndex, questionIndex, onNavigate }: EmbedNavigationProps) {
  let number = 0;
  return (
    <nav aria-label="Question navigation" className="flex flex-wrap gap-2">
      {sections.flatMap((section, s) => section.questions.map((question, q) => {
        number += 1;
        const current = s === sectionIndex && q === questionIndex;
        const answered = results.has(question.id);
        return (
          <Button key={question.id} size="icon" variant={current ? 'default' : answered ? 'secondary' : 'outline'}
            className="h-9 w-9 shrink-0" aria-current={current ? 'step' : undefined}
            aria-label={`Question ${number}${answered ? ', answered' : ''}`}
            onClick={() => onNavigate(s, q)}>{number}</Button>
        );
      }))}
    </nav>
  );
}