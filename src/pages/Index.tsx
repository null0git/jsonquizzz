import { ThemeProvider } from '@/context/ThemeContext';
import { QuizProvider, useQuiz } from '@/context/QuizContext';
import { JsonInput } from '@/components/quiz/JsonInput';
import { QuizPlayer } from '@/components/quiz/QuizPlayer';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { RatingDialog } from '@/components/rating/RatingDialog';
import { TestimonialsCarousel } from '@/components/rating/TestimonialsCarousel';
import { Button } from '@/components/ui/button';
import { Sparkles, HelpCircle, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { QuizSEO } from '@/components/QuizSEO';
import { NativeBannerAd, IframeBannerAd, SponsoredLink, SponsoredLink2 } from '@/components/ads/AdBanner';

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
        <div className="min-h-screen bg-background transition-colors duration-300 overflow-x-hidden">
          <div className="w-full border-b bg-background/80 backdrop-blur sticky top-0 z-20">
            <div className="max-w-4xl mx-auto px-3 sm:px-4 py-2 flex items-center justify-end gap-1 sm:gap-2 flex-wrap">
              <RatingDialog />
              <DarkModeToggle />
              <Button variant="outline" size="sm" asChild className="text-xs sm:text-sm h-8 sm:h-9 px-2 sm:px-3">
                <Link to="/learn">
                  <GraduationCap className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Learn</span>
                  <span className="sm:hidden ml-1">Learn</span>
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild className="text-xs sm:text-sm h-8 sm:h-9 px-2 sm:px-3">
                <Link to="/prompt-templates">
                  <Sparkles className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Prompt Templates</span>
                  <span className="sm:hidden ml-1">Templates</span>
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild className="text-xs sm:text-sm h-8 sm:h-9 px-2 sm:px-3">
                <Link to="/faq">
                  <HelpCircle className="h-4 w-4 sm:mr-1" />
                  <span className="hidden sm:inline">FAQ</span>
                </Link>
              </Button>
            </div>
          </div>
          <JsonInput onQuizLoad={loadQuiz} />
          <IframeBannerAd />
          <TestimonialsCarousel />
          <NativeBannerAd />
          <SponsoredLink />
          <SponsoredLink2 />

          <footer className="border-t mt-8 py-6 px-4 text-center text-xs sm:text-sm text-muted-foreground">
            <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-4 gap-y-2 mb-3">
              <a href="/" className="hover:text-foreground underline-offset-2 hover:underline">Home</a>
              <a href="/learn" className="hover:text-foreground underline-offset-2 hover:underline">Learn</a>
              <a href="/prompt-templates" className="hover:text-foreground underline-offset-2 hover:underline">Prompt Templates</a>
              <a href="/prompt-builder" className="hover:text-foreground underline-offset-2 hover:underline">Prompt Builder</a>
              <a href="/how-to-use" className="hover:text-foreground underline-offset-2 hover:underline">How to Use</a>
              <a href="/faq" className="hover:text-foreground underline-offset-2 hover:underline">FAQ</a>
              <a href="/privacy-policy" className="hover:text-foreground underline-offset-2 hover:underline">Privacy</a>
              <a href="/terms" className="hover:text-foreground underline-offset-2 hover:underline">Terms</a>
            </nav>
            <p>© {new Date().getFullYear()} JsonQuizzz · <a href="mailto:jsonquizzz@gmail.com" className="hover:text-foreground underline-offset-2 hover:underline">jsonquizzz@gmail.com</a></p>
          </footer>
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
