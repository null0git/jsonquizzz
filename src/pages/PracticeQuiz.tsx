import { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { QuizProvider, useQuiz } from '@/context/QuizContext';
import { QuizPlayer } from '@/components/quiz/QuizPlayer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle, FileJson, ArrowLeft } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { validateQuizJson, parseQuiz } from '@/lib/quiz-validator';
import { Link } from 'react-router-dom';

// Storage key for shared quizzes
const SHARED_QUIZZES_KEY = 'jsonquizzz_shared_quizzes';

function PracticeContent() {
  const { quizId } = useParams<{ quizId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { quiz, loadQuiz } = useQuiz();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showJsonInput, setShowJsonInput] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  useEffect(() => {
    if (!quizId) {
      setError('No quiz ID provided');
      setLoading(false);
      return;
    }

    // Try to load quiz from localStorage
    try {
      const storedQuizzes = localStorage.getItem(SHARED_QUIZZES_KEY);
      if (storedQuizzes) {
        const quizzes = JSON.parse(storedQuizzes) as Record<string, unknown>;
        const storedQuiz = quizzes[quizId];
        
        if (storedQuiz && typeof storedQuiz === 'object') {
          // Apply URL parameters for settings
          const quizData = { ...storedQuiz } as Record<string, unknown>;
          const settings = (quizData.settings || {}) as Record<string, unknown>;
          
          if (searchParams.get('shuffle') === 'true') {
            settings.shuffleQuestions = true;
          }
          if (searchParams.get('shuffleOptions') === 'true') {
            settings.shuffleOptions = true;
          }
          quizData.settings = settings;
          
          loadQuiz(quizData as unknown as Parameters<typeof loadQuiz>[0]);
          setLoading(false);
          return;
        }
      }
    } catch (e) {
      console.error('Error loading stored quiz:', e);
    }

    // Quiz not found in storage
    setLoading(false);
    setShowJsonInput(true);
  }, [quizId, loadQuiz, searchParams]);

  const handleLoadJson = () => {
    const validation = validateQuizJson(jsonInput);
    
    if (!validation.isValid) {
      setValidationErrors(validation.errors);
      return;
    }

    try {
      const parsedQuiz = parseQuiz(jsonInput);
      
      // Store in localStorage for sharing
      const storedQuizzes = localStorage.getItem(SHARED_QUIZZES_KEY);
      const quizzes = storedQuizzes ? JSON.parse(storedQuizzes) : {};
      quizzes[parsedQuiz.quizId] = parsedQuiz;
      localStorage.setItem(SHARED_QUIZZES_KEY, JSON.stringify(quizzes));
      
      setValidationErrors([]);
      loadQuiz(parsedQuiz);
    } catch {
      setValidationErrors(['Failed to parse quiz. Please check your JSON format.']);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="mt-4 text-muted-foreground">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            <Button asChild className="w-full mt-4">
              <Link to="/">Go to Home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (showJsonInput && !quiz) {
    return (
      <>
        <SEO 
          title="Practice Quiz"
          description="Load and practice a quiz on JsonQuizzz"
          canonicalUrl={`/practice/${quizId}`}
        />
        <div className="min-h-screen bg-background p-4 md:p-8">
          <div className="max-w-2xl mx-auto space-y-6">
            <Button variant="ghost" asChild className="mb-4">
              <Link to="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Link>
            </Button>
            
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <FileJson className="h-8 w-8 text-primary" />
                  <div>
                    <CardTitle>Quiz Not Found</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      The quiz "{quizId}" hasn't been loaded yet. Paste the quiz JSON below to start practicing.
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Paste your quiz JSON here..."
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  className="min-h-[300px] font-mono text-sm"
                />

                {validationErrors.length > 0 && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <ul className="list-disc list-inside space-y-1">
                        {validationErrors.map((err, idx) => (
                          <li key={idx}>{err}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}

                <Button 
                  onClick={handleLoadJson}
                  className="w-full"
                  disabled={!jsonInput.trim()}
                >
                  Load & Practice Quiz
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </>
    );
  }

  if (quiz) {
    return <QuizPlayer />;
  }

  return null;
}

export default function PracticeQuiz() {
  return (
    <ThemeProvider>
      <QuizProvider>
        <PracticeContent />
      </QuizProvider>
    </ThemeProvider>
  );
}
