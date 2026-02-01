import { Button } from '@/components/ui/button';
import { QuestionRenderer } from '@/components/questions/QuestionRenderer';
import { SectionProgress } from './SectionProgress';
import { QuizResults } from './QuizResults';
import { useQuiz } from '@/context/QuizContext';
import { ArrowRight } from 'lucide-react';
import type { QuestionResult } from '@/types/quiz';

export function QuizPlayer() {
  const { 
    quiz, 
    currentSectionIndex, 
    currentQuestionIndex,
    questionResults,
    isQuizComplete,
    submitAnswer,
    nextQuestion,
    getQuizResults,
    resetQuiz,
  } = useQuiz();

  if (!quiz) return null;

  if (isQuizComplete) {
    const results = getQuizResults();
    if (results) {
      return <QuizResults results={results} onReset={resetQuiz} />;
    }
  }

  const currentSection = quiz.sections[currentSectionIndex];
  const currentQuestion = currentSection.questions[currentQuestionIndex];
  const questionResult = questionResults.get(currentQuestion.id);
  const isAnswered = !!questionResult;

  const handleSubmit = (result: QuestionResult) => {
    submitAnswer(currentQuestion.id, result);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <h1 className="text-xl font-bold">{quiz.title}</h1>
          <p className="text-sm text-muted-foreground">{currentSection.title}</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid md:grid-cols-[1fr_300px] gap-6">
          <div className="space-y-4">
            <QuestionRenderer
              question={currentQuestion}
              onSubmit={handleSubmit}
              isAnswered={isAnswered}
              result={questionResult}
            />

            {isAnswered && (
              <div className="flex justify-end">
                <Button onClick={nextQuestion} className="gap-2">
                  Next Question
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          <div className="order-first md:order-last">
            <SectionProgress
              sections={quiz.sections}
              currentSectionIndex={currentSectionIndex}
              currentQuestionIndex={currentQuestionIndex}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
