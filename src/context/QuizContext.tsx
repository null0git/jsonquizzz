import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { Quiz, QuestionResult, SectionResult, QuizResult, QuizSettings } from '@/types/quiz';
import { useTheme } from './ThemeContext';

interface QuizState {
  quiz: Quiz | null;
  currentSectionIndex: number;
  currentQuestionIndex: number;
  questionResults: Map<string, QuestionResult>;
  isQuizComplete: boolean;
  settings: QuizSettings;
}

interface QuizContextType extends QuizState {
  loadQuiz: (quiz: Quiz) => void;
  submitAnswer: (questionId: string, result: QuestionResult) => void;
  nextQuestion: () => void;
  finishQuiz: () => void;
  getQuizResults: () => QuizResult | null;
  resetQuiz: () => void;
  updateSettings: (settings: Partial<QuizSettings>) => void;
  navigateToQuestion: (sectionIndex: number, questionIndex: number) => void;
}

const defaultSettings: QuizSettings = {
  showHints: true,
  showExplanations: true,
  instantFeedback: true,
  partialCredit: true,
  shuffleQuestions: false,
  shuffleOptions: false,
  adaptiveDifficulty: false,
  confidenceTracking: false,
};

const QuizContext = createContext<QuizContextType | null>(null);

export function QuizProvider({ children }: { children: React.ReactNode }) {
  const { setTheme } = useTheme();
  
  const [state, setState] = useState<QuizState>({
    quiz: null,
    currentSectionIndex: 0,
    currentQuestionIndex: 0,
    questionResults: new Map(),
    isQuizComplete: false,
    settings: defaultSettings,
  });

  const loadQuiz = useCallback((quiz: Quiz) => {
    // Apply quiz theme if provided
    if (quiz.theme) {
      setTheme(quiz.theme);
    }

    // Merge quiz settings with defaults
    const mergedSettings = { ...defaultSettings, ...quiz.settings };

    setState({
      quiz,
      currentSectionIndex: 0,
      currentQuestionIndex: 0,
      questionResults: new Map(),
      isQuizComplete: false,
      settings: mergedSettings,
    });
  }, [setTheme]);

  const submitAnswer = useCallback((questionId: string, result: QuestionResult) => {
    setState(prev => {
      const newResults = new Map(prev.questionResults);
      newResults.set(questionId, result);
      return { ...prev, questionResults: newResults };
    });
  }, []);

  const nextQuestion = useCallback(() => {
    setState(prev => {
      if (!prev.quiz) return prev;

      const currentSection = prev.quiz.sections[prev.currentSectionIndex];
      
      // Check if there are more questions in current section
      if (prev.currentQuestionIndex < currentSection.questions.length - 1) {
        return { ...prev, currentQuestionIndex: prev.currentQuestionIndex + 1 };
      }
      
      // Check if there are more sections
      if (prev.currentSectionIndex < prev.quiz.sections.length - 1) {
        return {
          ...prev,
          currentSectionIndex: prev.currentSectionIndex + 1,
          currentQuestionIndex: 0,
        };
      }
      
      // Quiz complete
      return { ...prev, isQuizComplete: true };
    });
  }, []);

  const finishQuiz = useCallback(() => {
    setState(prev => prev.quiz ? { ...prev, isQuizComplete: true } : prev);
  }, []);

  const getQuizResults = useCallback((): QuizResult | null => {
    if (!state.quiz) return null;

    const sectionResults: SectionResult[] = state.quiz.sections.map(section => {
      const results = section.questions.map(q => 
        state.questionResults.get(q.id) || {
          questionId: q.id,
          isCorrect: false,
          pointsEarned: 0,
          maxPoints: q.points,
          userAnswer: null,
        }
      );

      const totalPoints = results.reduce((sum, r) => sum + r.maxPoints, 0);
      const earnedPoints = results.reduce((sum, r) => sum + r.pointsEarned, 0);
      const correctCount = results.filter(r => r.isCorrect).length;
      const incorrectCount = results.filter(r => !r.isCorrect).length;

      return {
        sectionTitle: section.title,
        sectionType: section.type,
        results,
        totalPoints,
        earnedPoints,
        correctCount,
        incorrectCount,
      };
    });

    return {
      quizId: state.quiz.quizId,
      quizTitle: state.quiz.title,
      sections: sectionResults,
      totalPoints: sectionResults.reduce((sum, s) => sum + s.totalPoints, 0),
      earnedPoints: sectionResults.reduce((sum, s) => sum + s.earnedPoints, 0),
      correctCount: sectionResults.reduce((sum, s) => sum + s.correctCount, 0),
      incorrectCount: sectionResults.reduce((sum, s) => sum + s.incorrectCount, 0),
    };
  }, [state.quiz, state.questionResults]);

  const resetQuiz = useCallback(() => {
    setState({
      quiz: null,
      currentSectionIndex: 0,
      currentQuestionIndex: 0,
      questionResults: new Map(),
      isQuizComplete: false,
      settings: defaultSettings,
    });
  }, []);

  const updateSettings = useCallback((newSettings: Partial<QuizSettings>) => {
    setState(prev => ({
      ...prev,
      settings: { ...prev.settings, ...newSettings },
    }));
  }, []);

  const navigateToQuestion = useCallback((sectionIndex: number, questionIndex: number) => {
    setState(prev => {
      if (!prev.quiz) return prev;
      
      // Validate indices
      if (sectionIndex < 0 || sectionIndex >= prev.quiz.sections.length) return prev;
      const section = prev.quiz.sections[sectionIndex];
      if (questionIndex < 0 || questionIndex >= section.questions.length) return prev;
      
      return {
        ...prev,
        currentSectionIndex: sectionIndex,
        currentQuestionIndex: questionIndex,
      };
    });
  }, []);

  return (
    <QuizContext.Provider
      value={{
        ...state,
        loadQuiz,
        submitAnswer,
        nextQuestion,
        finishQuiz,
        getQuizResults,
        resetQuiz,
        updateSettings,
        navigateToQuestion,
      }}
    >
      {children}
    </QuizContext.Provider>
  );
}

export function useQuiz() {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
}
