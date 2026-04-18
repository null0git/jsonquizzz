import { MultipleChoiceCard } from './MultipleChoiceCard';
import { MultipleSelectCard } from './MultipleSelectCard';
import { TrueFalseCard } from './TrueFalseCard';
import { NumericCard } from './NumericCard';
import { ShortAnswerCard } from './ShortAnswerCard';
import { MatchingCard } from './MatchingCard';
import { FillInBlankCard } from './FillInBlankCard';
import { WordBankCard } from './WordBankCard';
import { OrderingCard } from './OrderingCard';
import { ErrorIdentificationCard } from './ErrorIdentificationCard';
import { ReadingComprehensionCard } from './ReadingComprehensionCard';
import { HighlightWordCard } from './HighlightWordCard';
import { MediaQuestionCard } from './MediaQuestionCard';
import { MultiPartCard } from './MultiPartCard';
import { CrosswordCard } from './CrosswordCard';
import { ImageChoiceCard } from './ImageChoiceCard';
import { GraphQuestionCard } from './GraphQuestionCard';
import type { 
  Question, 
  QuestionResult,
  MultipleChoiceQuestion,
  MultipleSelectQuestion,
  ImageChoiceQuestion,
  TrueFalseQuestion,
  NumericQuestion,
  ShortAnswerQuestion,
  MatchingQuestion,
  FillInBlankQuestion,
  WordBankQuestion,
  OrderingQuestion,
  ErrorIdentificationQuestion,
  ReadingComprehensionQuestion,
  HighlightWordQuestion,
  AudioQuestion,
  PictureQuestion,
  VideoQuestion,
  MultiPartQuestion,
  CrosswordQuestion,
  GraphQuestion,
} from '@/types/quiz';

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
          question={question as MultipleChoiceQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'multiple_choice_multiple':
      return (
        <MultipleSelectCard
          question={question as MultipleSelectQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'multiple_choice_image':
      return (
        <ImageChoiceCard
          question={question as ImageChoiceQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'true_false':
      return (
        <TrueFalseCard
          question={question as TrueFalseQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'numeric':
      return (
        <NumericCard
          question={question as NumericQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'short_answer':
      return (
        <ShortAnswerCard
          question={question as ShortAnswerQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'matching':
      return (
        <MatchingCard
          question={question as MatchingQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'fill_in_blank':
      return (
        <FillInBlankCard
          question={question as FillInBlankQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'word_bank':
      return (
        <WordBankCard
          question={question as WordBankQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'ordering':
      return (
        <OrderingCard
          question={question as OrderingQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'error_identification':
      return (
        <ErrorIdentificationCard
          question={question as ErrorIdentificationQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'reading_comprehension':
      return (
        <ReadingComprehensionCard
          question={question as ReadingComprehensionQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'highlight_word':
      return (
        <HighlightWordCard
          question={question as HighlightWordQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'audio':
      return (
        <MediaQuestionCard
          question={question as AudioQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'picture':
      return (
        <MediaQuestionCard
          question={question as PictureQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'video':
      return (
        <MediaQuestionCard
          question={question as VideoQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'multi_part':
      return (
        <MultiPartCard
          question={question as MultiPartQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'crossword':
      return (
        <CrosswordCard
          question={question as CrosswordQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    case 'graph_question':
      return (
        <GraphQuestionCard
          question={question as GraphQuestion}
          onSubmit={onSubmit}
          isAnswered={isAnswered}
          result={result}
        />
      );
    default:
      return (
        <div className="p-4 text-center text-muted-foreground">
          Unknown question type: {(question as Question).type}
        </div>
      );
  }
}
