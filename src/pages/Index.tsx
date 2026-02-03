import { ThemeProvider } from '@/context/ThemeContext';
import { QuizProvider, useQuiz } from '@/context/QuizContext';
import { JsonInput } from '@/components/quiz/JsonInput';
import { QuizPlayer } from '@/components/quiz/QuizPlayer';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';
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
          description="Transform JSON into interactive quizzes instantly. Support for multiple choice, true/false, matching, numeric & short answer questions. Free, no signup required. Perfect for students and educators."
        />
        <div className="relative min-h-screen bg-background transition-colors duration-300">
          <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
            <DarkModeToggle />
            <Button variant="outline" asChild>
              <Link to="/prompt-templates">
                <Sparkles className="h-4 w-4 mr-2" />
                Prompt Templates
              </Link>
            </Button>
          </div>
          <JsonInput onQuizLoad={loadQuiz} />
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

const Index = () => {
  return (
    <ThemeProvider>
      <QuizProvider>
        <QuizContent />
      </QuizProvider>
    </ThemeProvider>
  );
};

export default Index;
