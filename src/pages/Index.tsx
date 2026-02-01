import { QuizProvider, useQuiz } from '@/context/QuizContext';
import { JsonInput } from '@/components/quiz/JsonInput';
import { QuizPlayer } from '@/components/quiz/QuizPlayer';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Quiz } from '@/types/quiz';

function QuizContent() {
  const { quiz, loadQuiz } = useQuiz();
  const navigate = useNavigate();

  if (!quiz) {
    return (
      <div className="relative">
        <div className="absolute top-4 right-4 z-10">
          <Button variant="outline" onClick={() => navigate('/prompt-templates')}>
            <Sparkles className="h-4 w-4 mr-2" />
            Prompt Templates
          </Button>
        </div>
        <JsonInput onQuizLoad={loadQuiz} />
      </div>
    );
  }

  return <QuizPlayer />;
}

const Index = () => {
  return (
    <QuizProvider>
      <QuizContent />
    </QuizProvider>
  );
};

export default Index;
