import { Button } from '@/components/ui/button';
import { QuestionRenderer } from '@/components/questions/QuestionRenderer';
import { SectionProgress } from './SectionProgress';
import { QuizResults } from './QuizResults';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { useQuiz } from '@/context/QuizContext';
import { ArrowRight, RotateCcw } from 'lucide-react';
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

  // Calculate overall progress
  const totalQuestions = quiz.sections.reduce((sum, s) => sum + s.questions.length, 0);
  const answeredQuestions = questionResults.size;
  const progressPercent = (answeredQuestions / totalQuestions) * 100;

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      {/* Header */}
      <div className="border-b bg-card sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold">{quiz.title}</h1>
              <p className="text-sm text-muted-foreground">{currentSection.title}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={resetQuiz}
                className="rounded-full"
                title="Restart Quiz"
              >
                <RotateCcw className="h-5 w-5" />
              </Button>
              <DarkModeToggle />
            </div>
          </div>
          
          {/* Progress bar */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-sm text-muted-foreground mb-1">
              <span>Progress</span>
              <span>{answeredQuestions} / {totalQuestions} questions</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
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
