// Quiz Types - Extended for all question types

export type QuestionType = 
  | 'multiple_choice_single' 
  | 'multiple_choice_multiple'
  | 'multiple_choice_image'
  | 'true_false' 
  | 'numeric' 
  | 'short_answer'
  | 'matching'
  | 'fill_in_blank'
  | 'word_bank'
  | 'ordering'
  | 'error_identification'
  | 'reading_comprehension'
  | 'highlight_word'
  | 'audio'
  | 'picture'
  | 'crossword'
  | 'multi_part'
  | 'video'
  | 'graph_question';

export type QuizMode = 'practice' | 'test';

// Theme customization
export interface QuizTheme {
  darkMode?: boolean;
  primaryColor?: string;
  font?: string;
}

// Quiz settings/customization
export interface QuizSettings {
  showHints?: boolean;
  showExplanations?: boolean;
  instantFeedback?: boolean;
  partialCredit?: boolean;
  shuffleQuestions?: boolean;
  shuffleOptions?: boolean;
  adaptiveDifficulty?: boolean;
  confidenceTracking?: boolean;
}

export interface BaseQuestion {
  id: string;
  question: string;
  hint?: string;
  explanation: string;
  points: number;
  imageUrl?: string;
  audioUrl?: string;
  videoUrl?: string;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: 'multiple_choice_single';
  options: string[];
  correctAnswer: string;
  optionFeedback?: Record<string, string>;
}

export interface MultipleSelectQuestion extends BaseQuestion {
  type: 'multiple_choice_multiple';
  options: string[];
  correctAnswers: string[];
  optionFeedback?: Record<string, string>;
}

export interface TrueFalseQuestion extends BaseQuestion {
  type: 'true_false';
  correctAnswer: boolean;
}

export interface NumericQuestion extends BaseQuestion {
  type: 'numeric';
  correctAnswer: number;
  tolerance: number;
}

export interface ShortAnswerQuestion extends BaseQuestion {
  type: 'short_answer';
  correctAnswers: string[];
  caseSensitive: boolean;
}

export interface MatchingQuestion extends BaseQuestion {
  type: 'matching';
  pairs: Record<string, string>;
}

export interface BlankOption {
  options?: string[];
  correctAnswer: string;
}

export interface FillInBlankQuestion extends BaseQuestion {
  type: 'fill_in_blank';
  blanks: BlankOption[];
}

export interface WordBankQuestion extends BaseQuestion {
  type: 'word_bank';
  blanks: BlankOption[];
  wordBank: string[];
}

export interface OrderingQuestion extends BaseQuestion {
  type: 'ordering';
  items: string[];
  correctOrder: string[];
}

export interface ErrorIdentificationQuestion extends BaseQuestion {
  type: 'error_identification';
  sentence: string;
  errorWord: string;
  correction: string;
  options?: string[];
}

export interface ReadingComprehensionQuestion extends BaseQuestion {
  type: 'reading_comprehension';
  passage: string;
  subQuestions: SubQuestion[];
}

export interface SubQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
  points: number;
}

export interface HighlightWordQuestion extends BaseQuestion {
  type: 'highlight_word';
  sentence: string;
  words: string[];
  correctWords: string[];
}

export interface AudioQuestion extends BaseQuestion {
  type: 'audio';
  audioUrl: string;
  options: string[];
  correctAnswer: string;
}

export interface PictureQuestion extends BaseQuestion {
  type: 'picture';
  imageUrl: string;
  options: string[];
  correctAnswer: string;
}

export interface CrosswordClue {
  id: string;
  clue: string;
  answer: string;
  direction: 'across' | 'down';
  startRow: number;
  startCol: number;
}

export interface CrosswordQuestion extends BaseQuestion {
  type: 'crossword';
  gridSize: number;
  clues: CrosswordClue[];
}

export interface ImageOption {
  id: string;
  imageUrl: string;
  altText: string;
}

export interface ImageChoiceQuestion extends BaseQuestion {
  type: 'multiple_choice_image';
  options: ImageOption[];
  correctAnswer: string;
  optionFeedback?: Record<string, string>;
}

export interface MultiPartQuestion extends BaseQuestion {
  type: 'multi_part';
  subQuestions: SubQuestion[];
}

export interface VideoQuestion extends BaseQuestion {
  type: 'video';
  videoUrl: string;
  options: string[];
  correctAnswer: string;
}

export interface GraphConfig {
  functions: string[];
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  showGrid?: boolean;
  showAxes?: boolean;
}

export interface GraphQuestion extends BaseQuestion {
  type: 'graph_question';
  graph: GraphConfig;
  options: string[];
  correctAnswer: string;
  optionFeedback?: Record<string, string>;
}

export type Question = 
  | MultipleChoiceQuestion 
  | MultipleSelectQuestion
  | ImageChoiceQuestion
  | TrueFalseQuestion 
  | NumericQuestion 
  | ShortAnswerQuestion
  | MatchingQuestion
  | FillInBlankQuestion
  | WordBankQuestion
  | OrderingQuestion
  | ErrorIdentificationQuestion
  | ReadingComprehensionQuestion
  | HighlightWordQuestion
  | AudioQuestion
  | PictureQuestion
  | CrosswordQuestion
  | MultiPartQuestion
  | VideoQuestion
  | GraphQuestion;

export interface Section {
  type: QuestionType;
  title: string;
  questions: Question[];
}

export interface QuizTimerSettings {
  enabled: boolean;
  duration: number; // in seconds
  warningAt?: number; // seconds remaining to show warning
  autoSubmit?: boolean;
}

export interface Quiz {
  quizId: string;
  title: string;
  mode: QuizMode;
  timer?: QuizTimerSettings;
  theme?: QuizTheme;
  settings?: QuizSettings;
  sections: Section[];
}

export interface QuestionResult {
  questionId: string;
  isCorrect: boolean;
  pointsEarned: number;
  maxPoints: number;
  userAnswer: unknown;
  partialScore?: number;
}

export interface SectionResult {
  sectionTitle: string;
  sectionType: QuestionType;
  results: QuestionResult[];
  totalPoints: number;
  earnedPoints: number;
  correctCount: number;
  incorrectCount: number;
}

export interface QuizResult {
  quizId: string;
  quizTitle: string;
  sections: SectionResult[];
  totalPoints: number;
  earnedPoints: number;
  correctCount: number;
  incorrectCount: number;
}
