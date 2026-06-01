// Types for modules, lessons, and progress tracking

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  slug: string;
  description?: string;
  content: string; // Markdown/HTML content
  order: number;
  duration_minutes?: number;
  resources?: string[]; // URLs to external resources
  embeddedQuizzes?: string[]; // Quiz IDs embedded in lesson
  prerequisites?: string[]; // Lesson IDs that must be completed first
}

export interface Module {
  id: string;
  courseId: string;
  title: string;
  slug: string;
  description?: string;
  order: number;
  lessons: Lesson[];
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  completedAt?: number; // timestamp
  timeSpent: number; // in seconds
  lastAccessedAt: number; // timestamp
}

export interface ModuleProgress {
  moduleId: string;
  lessonsProgress: Map<string, LessonProgress>;
  completedAt?: number; // timestamp
}

export interface QuizProgress {
  quizId: string;
  lessonId: string;
  moduleId: string;
  courseId: string;
  score: number;
  maxScore: number;
  attempts: number;
  completedAt?: number; // timestamp
  responses: Map<string, any>; // Store user responses
}

export interface CourseProgress {
  courseId: string;
  userId?: string;
  modulesProgress: Map<string, ModuleProgress>;
  quizzesProgress: Map<string, QuizProgress>;
  overallProgress: number; // percentage
  completedAt?: number; // timestamp
  lastAccessedAt: number; // timestamp
}

export interface RichContent {
  type: 'markdown' | 'html' | 'youtube' | 'image' | 'table' | 'codeblock' | 'math' | 'graph';
  content: string;
  metadata?: Record<string, any>;
}

export interface EmbeddedQuiz {
  id: string;
  quizData: Quiz;
  showFeedback: boolean;
  storeScores: boolean;
  position: 'inline' | 'end';
}

export interface Quiz {
  quizId: string;
  title: string;
  sections: QuizSection[];
  theme?: QuizTheme;
  settings?: QuizSettings;
}

export interface QuizSection {
  id: string;
  title: string;
  type: string;
  questions: Question[];
}

export interface Question {
  id: string;
  text: string;
  type: string;
  points: number;
  options?: QuestionOption[];
  correctAnswer?: string | string[];
  explanation?: string;
}

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect?: boolean;
}

export interface QuestionResult {
  questionId: string;
  isCorrect: boolean;
  pointsEarned: number;
  maxPoints: number;
  userAnswer: any;
  attemptTime?: number;
}

export interface SectionResult {
  sectionTitle: string;
  sectionType: string;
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

export interface QuizTheme {
  darkMode?: boolean;
  primaryColor?: string;
  font?: string;
}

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
