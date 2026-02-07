import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { QuestionRenderer } from '@/components/questions/QuestionRenderer';
import { SectionProgress } from './SectionProgress';
import { QuizResults } from './QuizResults';
import { QuizReview } from './QuizReview';
import { QuizTimer } from './QuizTimer';
import { ShareQuizDialog } from './ShareQuizDialog';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { useQuiz } from '@/context/QuizContext';
import { useQuizAnalytics } from '@/hooks/useQuizAnalytics';
import { ArrowRight, RotateCcw, SkipForward, ListChecks } from 'lucide-react';
import type { QuestionResult } from '@/types/quiz';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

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
    navigateToQuestion,
  } = useQuiz();

  const {
    analytics,
    initializeAnalytics,
    startQuestion,
    recordAnswer,
    finalizeAnalytics,
    getFormattedTime,
  } = useQuizAnalytics();

  const [skippedQuestions, setSkippedQuestions] = useState<Set<string>>(new Set());
  const [showReview, setShowReview] = useState(false);
  const [showTimeUpDialog, setShowTimeUpDialog] = useState(false);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);

  // Initialize analytics when quiz loads
  useEffect(() => {
    if (quiz) {
      const totalQuestions = quiz.sections.reduce((sum, s) => sum + s.questions.length, 0);
      initializeAnalytics(quiz.quizId, quiz.title, totalQuestions);
    }
  }, [quiz, initializeAnalytics]);

  // Track current question timing
  useEffect(() => {
    if (quiz && !isQuizComplete) {
      const currentSection = quiz.sections[currentSectionIndex];
      if (currentSection) {
        const currentQuestion = currentSection.questions[currentQuestionIndex];
        if (currentQuestion) {
          startQuestion(currentQuestion.id, currentQuestion.points);
        }
      }
    }
  }, [quiz, currentSectionIndex, currentQuestionIndex, isQuizComplete, startQuestion]);

  // Finalize analytics when quiz completes
  useEffect(() => {
    if (isQuizComplete) {
      finalizeAnalytics();
    }
  }, [isQuizComplete, finalizeAnalytics]);

  const handleTimeUp = useCallback(() => {
    setIsTimerPaused(true);
    if (quiz?.timer?.autoSubmit) {
      // Auto submit if configured
      setShowTimeUpDialog(false);
      // Force complete
    } else {
      setShowTimeUpDialog(true);
    }
  }, [quiz?.timer?.autoSubmit]);

  const handleSkipQuestion = useCallback(() => {
    if (!quiz) return;
    const currentSection = quiz.sections[currentSectionIndex];
    const currentQuestion = currentSection.questions[currentQuestionIndex];
    
    setSkippedQuestions(prev => new Set(prev).add(currentQuestion.id));
    nextQuestion();
  }, [quiz, currentSectionIndex, currentQuestionIndex, nextQuestion]);

  const handleNavigateToQuestion = useCallback((sectionIdx: number, questionIdx: number) => {
    if (navigateToQuestion) {
      navigateToQuestion(sectionIdx, questionIdx);
    }
  }, [navigateToQuestion]);

  const handleSubmitQuiz = useCallback(() => {
    // Mark quiz as complete by navigating past the last question
    if (quiz) {
      const lastSection = quiz.sections.length - 1;
      const lastQuestion = quiz.sections[lastSection].questions.length - 1;
      if (navigateToQuestion) {
        navigateToQuestion(lastSection, lastQuestion);
      }
      // Then call next to complete
      nextQuestion();
    }
  }, [quiz, navigateToQuestion, nextQuestion]);

  if (!quiz) return null;

  if (isQuizComplete) {
    const results = getQuizResults();
    if (results) {
      return (
        <QuizResults 
          results={results} 
          onReset={resetQuiz}
          analytics={analytics}
          getFormattedTime={getFormattedTime}
          onShare={() => setShowShareDialog(true)}
        />
      );
    }
  }

  const currentSection = quiz.sections[currentSectionIndex];
  const currentQuestion = currentSection.questions[currentQuestionIndex];
  const questionResult = questionResults.get(currentQuestion.id);
  const isAnswered = !!questionResult;

  const handleSubmit = (result: QuestionResult) => {
    // Remove from skipped if it was skipped before
    setSkippedQuestions(prev => {
      const newSet = new Set(prev);
      newSet.delete(currentQuestion.id);
      return newSet;
    });
    
    // Record analytics
    recordAnswer(
      currentQuestion.id,
      result.isCorrect,
      result.pointsEarned,
      result.maxPoints
    );
    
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
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold truncate">{quiz.title}</h1>
              <p className="text-sm text-muted-foreground">{currentSection.title}</p>
            </div>
            <div className="flex items-center gap-2">
              {quiz.timer?.enabled && (
                <QuizTimer 
                  duration={quiz.timer.duration}
                  onTimeUp={handleTimeUp}
                  isPaused={isTimerPaused}
                  showWarningAt={quiz.timer.warningAt}
                />
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowReview(!showReview)}
                className="rounded-full"
                title="Review Questions"
              >
                <ListChecks className="h-5 w-5" />
              </Button>
              <ShareQuizDialog quiz={quiz} />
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

            <div className="flex justify-between gap-2">
              {!isAnswered && quiz.mode === 'test' && (
                <Button 
                  variant="outline" 
                  onClick={handleSkipQuestion}
                  className="gap-2"
                >
                  <SkipForward className="h-4 w-4" />
                  Skip for now
                </Button>
              )}
              
              {isAnswered && (
                <Button onClick={nextQuestion} className="gap-2 ml-auto">
                  Next Question
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          <div className="order-first md:order-last space-y-4">
            {showReview ? (
              <QuizReview
                sections={quiz.sections}
                questionResults={questionResults}
                skippedQuestions={skippedQuestions}
                onNavigateToQuestion={handleNavigateToQuestion}
                onSubmitQuiz={handleSubmitQuiz}
                currentSectionIndex={currentSectionIndex}
                currentQuestionIndex={currentQuestionIndex}
              />
            ) : (
              <SectionProgress
                sections={quiz.sections}
                currentSectionIndex={currentSectionIndex}
                currentQuestionIndex={currentQuestionIndex}
              />
            )}
          </div>
        </div>
      </div>

      {/* Time Up Dialog */}
      <AlertDialog open={showTimeUpDialog} onOpenChange={setShowTimeUpDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Time's Up!</AlertDialogTitle>
            <AlertDialogDescription>
              Your time has expired. Would you like to submit your quiz now, or continue reviewing your answers?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIsTimerPaused(false)}>
              Continue Reviewing
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleSubmitQuiz}>
              Submit Quiz
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
