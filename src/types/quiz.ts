// Quiz Types
export type QuestionType = 
  | 'multiple_choice_single' 
  | 'true_false' 
  | 'numeric' 
  | 'short_answer'
  | 'matching';

export interface BaseQuestion {
  id: string;
  question: string;
  hint?: string;
  explanation: string;
  points: number;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: 'multiple_choice_single';
  options: string[];
  correctAnswer: string;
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

export type Question = 
  | MultipleChoiceQuestion 
  | TrueFalseQuestion 
  | NumericQuestion 
  | ShortAnswerQuestion
  | MatchingQuestion;

export interface Section {
  type: QuestionType;
  title: string;
  questions: Question[];
}

export interface Quiz {
  quizId: string;
  title: string;
  mode: 'practice';
  sections: Section[];
}

export interface QuestionResult {
  questionId: string;
  isCorrect: boolean;
  pointsEarned: number;
  maxPoints: number;
  userAnswer: unknown;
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
