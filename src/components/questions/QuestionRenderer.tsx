import { MultipleChoiceCard } from './MultipleChoiceCard';
import { TrueFalseCard } from './TrueFalseCard';
import { NumericCard } from './NumericCard';
import { ShortAnswerCard } from './ShortAnswerCard';
import { MatchingCard } from './MatchingCard';
import type { Question, QuestionResult } from '@/types/quiz';

interface QuestionRendererProps {
  question: Question;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

export function QuestionRenderer({ question, onSubmit, isAnswered, result }: QuestionRendererProps) {
  switch (question.type) {
    case 'multiple_choice_single':
      return (
        <MultipleChoiceCard
          question={question}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'true_false':
      return (
        <TrueFalseCard
          question={question}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'numeric':
      return (
        <NumericCard
          question={question}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'short_answer':
      return (
        <ShortAnswerCard
          question={question}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'matching':
      return (
        <MatchingCard
          question={question}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    default:
      return (
        <div className="p-4 text-center text-muted-foreground">
          Unknown question type
        </div>
      );
  }
}
