import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { QuestionRenderer } from '@/components/questions/QuestionRenderer';
import { SectionProgress } from './SectionProgress';
import { QuizResults } from './QuizResults';
import { QuizReview } from './QuizReview';
import { QuizTimer } from './QuizTimer';
import { ShareQuizDialog } from './ShareQuizDialog';
import { ExamExportDialog } from './ExamExportDialog';
import { EmbedNavigation } from './EmbedNavigation';
import { EmbeddedQuizResults } from './EmbeddedQuizResults';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { useQuiz } from '@/context/QuizContext';
import { useQuizAnalytics } from '@/hooks/useQuizAnalytics';
import { ArrowLeft, ArrowRight, RotateCcw, SkipForward, ListChecks } from 'lucide-react';
import type { QuestionResult } from '@/types/quiz';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface QuizPlayerProps {
  shareId?: string | null;
  embedded?: boolean;
}

export function QuizPlayer({ shareId, embedded = false }: QuizPlayerProps) {
  const {
    quiz, currentSectionIndex, currentQuestionIndex, questionResults,
    isQuizComplete, submitAnswer, nextQuestion, finishQuiz, getQuizResults, resetQuiz, navigateToQuestion, loadQuiz,
  } = useQuiz();

  const { analytics, initializeAnalytics, startQuestion, recordAnswer, finalizeAnalytics, getFormattedTime } = useQuizAnalytics();

  const [skippedQuestions, setSkippedQuestions] = useState<Set<string>>(new Set());
  const [showReview, setShowReview] = useState(false);
  const [showTimeUpDialog, setShowTimeUpDialog] = useState(false);
  const [isTimerPaused, setIsTimerPaused] = useState(false);

  useEffect(() => {
    if (quiz) {
      const totalQuestions = quiz.sections.reduce((sum, s) => sum + s.questions.length, 0);
      initializeAnalytics(quiz.quizId, quiz.title, totalQuestions);
    }
  }, [quiz, initializeAnalytics]);

  useEffect(() => {
    if (quiz && !isQuizComplete) {
      const currentSection = quiz.sections[currentSectionIndex];
      if (currentSection) {
        const currentQuestion = currentSection.questions[currentQuestionIndex];
        if (currentQuestion) startQuestion(currentQuestion.id, currentQuestion.points);
      }
    }
  }, [quiz, currentSectionIndex, currentQuestionIndex, isQuizComplete, startQuestion]);

  useEffect(() => {
    if (isQuizComplete) finalizeAnalytics();
  }, [isQuizComplete, finalizeAnalytics]);


  const handleTimeUp = useCallback(() => {
    setIsTimerPaused(true);
    if (quiz?.timer?.autoSubmit) setShowTimeUpDialog(false);
    else setShowTimeUpDialog(true);
  }, [quiz?.timer?.autoSubmit]);

  const handleSkipQuestion = useCallback(() => {
    if (!quiz) return;
    const currentSection = quiz.sections[currentSectionIndex];
    const currentQuestion = currentSection.questions[currentQuestionIndex];
    setSkippedQuestions(prev => new Set(prev).add(currentQuestion.id));
    nextQuestion();
  }, [quiz, currentSectionIndex, currentQuestionIndex, nextQuestion]);

  const handleSubmitQuiz = useCallback(() => {
    finishQuiz();
  }, [finishQuiz]);

  // Global keyboard shortcuts: ArrowRight/Enter = Next (when answered),
  // ArrowLeft = Previous, S = Skip (test mode, unanswered)
  useEffect(() => {
    if (!quiz || isQuizComplete) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const section = quiz.sections[currentSectionIndex];
      const q = section?.questions[currentQuestionIndex];
      if (!q) return;
      const answered = questionResults.has(q.id);

      if ((e.key === 'ArrowRight' || e.key === 'Enter') && answered) {
        e.preventDefault();
        nextQuestion();
      } else if (e.key === 'ArrowLeft') {
        if (currentQuestionIndex > 0) {
          e.preventDefault();
          navigateToQuestion(currentSectionIndex, currentQuestionIndex - 1);
        } else if (currentSectionIndex > 0) {
          e.preventDefault();
          const prevSec = quiz.sections[currentSectionIndex - 1];
          navigateToQuestion(currentSectionIndex - 1, prevSec.questions.length - 1);
        }
      } else if ((e.key === 's' || e.key === 'S') && !answered && quiz.mode === 'test') {
        e.preventDefault();
        handleSkipQuestion();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quiz, isQuizComplete, currentSectionIndex, currentQuestionIndex, questionResults, nextQuestion, navigateToQuestion, handleSkipQuestion]);

  if (!quiz) return null;

  if (isQuizComplete) {
    const results = getQuizResults();
    if (results) {
      if (embedded) return <EmbeddedQuizResults results={results} onRetry={() => {
        setSkippedQuestions(new Set());
        setShowTimeUpDialog(false);
        setIsTimerPaused(false);
        loadQuiz({ ...quiz });
      }} />;
      return (
        <QuizResults
          results={results}
          onReset={resetQuiz}
          analytics={analytics}
          getFormattedTime={getFormattedTime}
          shareId={shareId || undefined}
        />
      );
    }
  }

  const currentSection = quiz.sections[currentSectionIndex];
  const currentQuestion = currentSection.questions[currentQuestionIndex];
  const questionResult = questionResults.get(currentQuestion.id);
  const isAnswered = !!questionResult;

  const handleSubmit = (result: QuestionResult) => {
    setSkippedQuestions(prev => { const s = new Set(prev); s.delete(currentQuestion.id); return s; });
    recordAnswer(currentQuestion.id, result.isCorrect, result.pointsEarned, result.maxPoints);
    submitAnswer(currentQuestion.id, result);
  };

  const totalQuestions = quiz.sections.reduce((sum, s) => sum + s.questions.length, 0);
  const answeredQuestions = questionResults.size;
  const progressPercent = (answeredQuestions / totalQuestions) * 100;

  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      {/* Sticky mobile-friendly header */}
      {!embedded && <div className="border-b bg-card sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h1 className="text-base sm:text-xl font-bold truncate">{quiz.title}</h1>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">{currentSection.title}</p>
            </div>
            <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
              {quiz.timer?.enabled && (
                <QuizTimer duration={quiz.timer.duration} onTimeUp={handleTimeUp} isPaused={isTimerPaused} showWarningAt={quiz.timer.warningAt} />
              )}
              <Button variant="ghost" size="icon" onClick={() => setShowReview(!showReview)} className="rounded-full h-8 w-8 sm:h-9 sm:w-9" title="Review">
                <ListChecks className="h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
              <ShareQuizDialog quiz={quiz} />
              <ExamExportDialog quiz={quiz} />
              <Button variant="ghost" size="icon" onClick={resetQuiz} className="rounded-full h-8 w-8 sm:h-9 sm:w-9" title="Restart">
                <RotateCcw className="h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
              <DarkModeToggle />
            </div>
          </div>
          {/* Progress bar */}
          <div className="mt-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Progress</span>
              <span>{answeredQuestions}/{totalQuestions}</span>
            </div>
            <div className="h-1.5 sm:h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary transition-all duration-300 rounded-full" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>
        </div>
      </div>}

      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        {/* Mobile: show review as overlay, Desktop: sidebar */}
        <div className={embedded ? 'max-w-2xl mx-auto space-y-4' : 'grid md:grid-cols-[minmax(0,1fr)_280px] gap-4 sm:gap-6'}>
          {embedded && <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
              <span>{answeredQuestions}/{totalQuestions} answered</span>
              {quiz.timer?.enabled && <QuizTimer duration={quiz.timer.duration} onTimeUp={handleTimeUp} isPaused={isTimerPaused} showWarningAt={quiz.timer.warningAt} />}
            </div>
            <EmbedNavigation sections={quiz.sections} results={questionResults} sectionIndex={currentSectionIndex} questionIndex={currentQuestionIndex} onNavigate={navigateToQuestion} />
          </div>}
          <div className="space-y-4 min-w-0">
            <QuestionRenderer question={currentQuestion} onSubmit={handleSubmit} isAnswered={isAnswered} result={questionResult} />
            <div className="flex justify-between gap-2">
              {embedded && <Button variant="outline" disabled={currentSectionIndex === 0 && currentQuestionIndex === 0} aria-label="Previous question" onClick={() => {
                if (currentQuestionIndex > 0) navigateToQuestion(currentSectionIndex, currentQuestionIndex - 1);
                else if (currentSectionIndex > 0) navigateToQuestion(currentSectionIndex - 1, quiz.sections[currentSectionIndex - 1].questions.length - 1);
              }}><ArrowLeft className="h-4 w-4" /></Button>}
              {!isAnswered && quiz.mode === 'test' && (
                <Button variant="outline" onClick={handleSkipQuestion} className="gap-2 text-sm">
                  <SkipForward className="h-4 w-4" /> Skip
                </Button>
              )}
              {isAnswered && (
                <Button onClick={nextQuestion} className="gap-2 ml-auto text-sm">
                  Next <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
            {embedded && <Button variant="outline" className="w-full" onClick={handleSubmitQuiz}>
              {answeredQuestions < totalQuestions ? `Submit Quiz (${totalQuestions - answeredQuestions} unanswered)` : 'Submit Quiz'}
            </Button>}
          </div>

          {/* Sidebar - hidden on mobile unless review is toggled */}
          {!embedded && <div className={`${showReview ? 'block' : 'hidden'} md:block order-first md:order-last`}>
            {showReview ? (
              <QuizReview
                sections={quiz.sections}
                questionResults={questionResults}
                skippedQuestions={skippedQuestions}
                onNavigateToQuestion={(s, q) => navigateToQuestion(s, q)}
                onSubmitQuiz={handleSubmitQuiz}
                currentSectionIndex={currentSectionIndex}
                currentQuestionIndex={currentQuestionIndex}
              />
            ) : (
              <SectionProgress sections={quiz.sections} currentSectionIndex={currentSectionIndex} currentQuestionIndex={currentQuestionIndex} />
            )}
          </div>}
        </div>
      </div>

      <AlertDialog open={showTimeUpDialog} onOpenChange={setShowTimeUpDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Time's Up!</AlertDialogTitle>
            <AlertDialogDescription>Your time has expired. Submit now or continue reviewing?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIsTimerPaused(false)}>Continue</AlertDialogCancel>
            <AlertDialogAction onClick={handleSubmitQuiz}>Submit Quiz</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
