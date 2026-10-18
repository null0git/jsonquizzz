import { render, act } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { QuizProvider, useQuiz } from './QuizContext';
import type { Quiz } from '@/types/quiz';

vi.mock('./ThemeContext', () => ({ useTheme: () => ({ setTheme: vi.fn() }) }));

const quiz: Quiz = {
  quizId: 'embed-test', title: 'Embed test', mode: 'test',
  sections: [{ type: 'true_false', title: 'Questions', questions: [
    { type: 'true_false', id: 'q1', question: 'First', correctAnswer: true, explanation: '', points: 3 },
    { type: 'true_false', id: 'q2', question: 'Second', correctAnswer: false, explanation: '', points: 2 },
  ] }],
};

describe('embedded quiz completion', () => {
  it('submits from any question and includes unanswered questions in final results', () => {
    let context: ReturnType<typeof useQuiz> | undefined;
    function Probe() { context = useQuiz(); return null; }
    render(<QuizProvider><Probe /></QuizProvider>);
    act(() => context?.loadQuiz(quiz));
    act(() => context?.submitAnswer('q1', { questionId: 'q1', isCorrect: true, pointsEarned: 3, maxPoints: 3, userAnswer: true }));
    act(() => context?.finishQuiz());
    expect(context?.isQuizComplete).toBe(true);
    expect(context?.getQuizResults()).toMatchObject({ totalPoints: 5, earnedPoints: 3, correctCount: 1, incorrectCount: 1 });
    act(() => context?.loadQuiz({ ...quiz }));
    expect(context?.isQuizComplete).toBe(false);
    expect(context?.questionResults.size).toBe(0);
  });
});