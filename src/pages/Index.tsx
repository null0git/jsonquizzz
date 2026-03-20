import { ThemeProvider } from '@/context/ThemeContext';
import { QuizProvider, useQuiz } from '@/context/QuizContext';
import { JsonInput } from '@/components/quiz/JsonInput';
import { QuizPlayer } from '@/components/quiz/QuizPlayer';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { RatingDialog } from '@/components/rating/RatingDialog';
import { TestimonialsCarousel } from '@/components/rating/TestimonialsCarousel';
import { Button } from '@/components/ui/button';
import { Sparkles, HelpCircle, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { QuizSEO } from '@/components/QuizSEO';

function QuizContent() {
  const { quiz, loadQuiz } = useQuiz();

  if (!quiz) {
    return (
      <>
        <SEO
          canonicalUrl="/"
          title="Create Interactive Quizzes from JSON"
          description="Transform JSON into interactive quizzes instantly. Support for multiple choice, true/false, matching, numeric & short answer questions. Free, no signup required."
        />
        <div className="relative min-h-screen bg-background transition-colors duration-300">
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 flex items-center gap-1 sm:gap-2">
            <RatingDialog />
            <DarkModeToggle />
            <Button variant="outline" size="sm" asChild className="text-xs sm:text-sm">
              <Link to="/prompt-templates">
                <Sparkles className="h-4 w-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Prompt Templates</span>
                <span className="sm:hidden">Templates</span>
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild className="text-xs sm:text-sm">
              <Link to="/ratings-analytics">
                <BarChart3 className="h-4 w-4 sm:mr-1" />
                <span className="hidden sm:inline">Analytics</span>
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild className="text-xs sm:text-sm">
              <Link to="/faq">
                <HelpCircle className="h-4 w-4 sm:mr-1" />
                <span className="hidden sm:inline">FAQ</span>
              </Link>
            </Button>
          </div>
          <JsonInput onQuizLoad={loadQuiz} />
          <TestimonialsCarousel />
        </div>
      </>
    );
  }

  return (
    <>
      <QuizSEO quiz={quiz} />
      <QuizPlayer />
    </>
  );
}

const Index = () => (
  <ThemeProvider>
    <QuizProvider>
      <QuizContent />
    </QuizProvider>
  </ThemeProvider>
);

export default Index;
