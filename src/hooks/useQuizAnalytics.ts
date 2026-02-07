import { useState, useCallback, useRef } from 'react';

export interface QuestionAnalytics {
  questionId: string;
  startTime: number;
  endTime?: number;
  timeSpent: number;
  attempts: number;
  isCorrect: boolean;
  pointsEarned: number;
  maxPoints: number;
}

export interface QuizAnalytics {
  quizId: string;
  quizTitle: string;
  startTime: number;
  endTime?: number;
  totalTimeSpent: number;
  questionsAnalytics: Map<string, QuestionAnalytics>;
  totalQuestions: number;
  completedQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  totalPoints: number;
  earnedPoints: number;
  averageTimePerQuestion: number;
  completionRate: number;
  averageScore: number;
}

export function useQuizAnalytics() {
  const [analytics, setAnalytics] = useState<QuizAnalytics | null>(null);
  const currentQuestionStartTime = useRef<number>(0);

  const initializeAnalytics = useCallback((quizId: string, quizTitle: string, totalQuestions: number) => {
    setAnalytics({
      quizId,
      quizTitle,
      startTime: Date.now(),
      totalTimeSpent: 0,
      questionsAnalytics: new Map(),
      totalQuestions,
      completedQuestions: 0,
      correctAnswers: 0,
      incorrectAnswers: 0,
      totalPoints: 0,
      earnedPoints: 0,
      averageTimePerQuestion: 0,
      completionRate: 0,
      averageScore: 0,
    });
    currentQuestionStartTime.current = Date.now();
  }, []);

  const startQuestion = useCallback((questionId: string, maxPoints: number) => {
    currentQuestionStartTime.current = Date.now();
    
    setAnalytics(prev => {
      if (!prev) return null;
      
      const existingAnalytics = prev.questionsAnalytics.get(questionId);
      if (!existingAnalytics) {
        const newAnalytics = new Map(prev.questionsAnalytics);
        newAnalytics.set(questionId, {
          questionId,
          startTime: Date.now(),
          timeSpent: 0,
          attempts: 0,
          isCorrect: false,
          pointsEarned: 0,
          maxPoints,
        });
        return { ...prev, questionsAnalytics: newAnalytics };
      }
      
      return prev;
    });
  }, []);

  const recordAnswer = useCallback((
    questionId: string,
    isCorrect: boolean,
    pointsEarned: number,
    maxPoints: number
  ) => {
    const endTime = Date.now();
    const timeSpent = endTime - currentQuestionStartTime.current;
    
    setAnalytics(prev => {
      if (!prev) return null;
      
      const newAnalytics = new Map(prev.questionsAnalytics);
      const existing = newAnalytics.get(questionId);
      
      newAnalytics.set(questionId, {
        questionId,
        startTime: existing?.startTime || currentQuestionStartTime.current,
        endTime,
        timeSpent: (existing?.timeSpent || 0) + timeSpent,
        attempts: (existing?.attempts || 0) + 1,
        isCorrect,
        pointsEarned,
        maxPoints,
      });

      const allAnalytics = Array.from(newAnalytics.values());
      const completedQuestions = allAnalytics.filter(a => a.endTime).length;
      const correctAnswers = allAnalytics.filter(a => a.isCorrect).length;
      const incorrectAnswers = allAnalytics.filter(a => a.endTime && !a.isCorrect).length;
      const totalTimeSpent = allAnalytics.reduce((sum, a) => sum + a.timeSpent, 0);
      const earnedPoints = allAnalytics.reduce((sum, a) => sum + a.pointsEarned, 0);
      const totalPoints = allAnalytics.reduce((sum, a) => sum + a.maxPoints, 0);

      return {
        ...prev,
        questionsAnalytics: newAnalytics,
        completedQuestions,
        correctAnswers,
        incorrectAnswers,
        totalTimeSpent,
        earnedPoints,
        totalPoints: totalPoints || prev.totalPoints,
        averageTimePerQuestion: completedQuestions > 0 ? totalTimeSpent / completedQuestions : 0,
        completionRate: prev.totalQuestions > 0 ? (completedQuestions / prev.totalQuestions) * 100 : 0,
        averageScore: totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0,
      };
    });
    
    currentQuestionStartTime.current = Date.now();
  }, []);

  const finalizeAnalytics = useCallback(() => {
    setAnalytics(prev => {
      if (!prev) return null;
      return {
        ...prev,
        endTime: Date.now(),
        totalTimeSpent: Date.now() - prev.startTime,
      };
    });
  }, []);

  const getFormattedTime = useCallback((ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  }, []);

  const getAnalyticsSummary = useCallback(() => {
    if (!analytics) return null;
    
    return {
      completionRate: `${analytics.completionRate.toFixed(1)}%`,
      averageScore: `${analytics.averageScore.toFixed(1)}%`,
      totalTime: getFormattedTime(analytics.totalTimeSpent),
      averageTimePerQuestion: getFormattedTime(analytics.averageTimePerQuestion),
      correctAnswers: analytics.correctAnswers,
      incorrectAnswers: analytics.incorrectAnswers,
      earnedPoints: analytics.earnedPoints,
      totalPoints: analytics.totalPoints,
    };
  }, [analytics, getFormattedTime]);

  return {
    analytics,
    initializeAnalytics,
    startQuestion,
    recordAnswer,
    finalizeAnalytics,
    getFormattedTime,
    getAnalyticsSummary,
  };
}
