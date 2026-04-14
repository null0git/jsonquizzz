import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileJson, Upload, AlertCircle, Copy, Check, HelpCircle, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { validateQuizJson, parseQuiz } from '@/lib/quiz-validator';
import { FileUpload } from './FileUpload';
import type { Quiz } from '@/types/quiz';

interface JsonInputProps {
  onQuizLoad: (quiz: Quiz) => void;
}

export function JsonInput({ onQuizLoad }: JsonInputProps) {
  const [jsonInput, setJsonInput] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [inputMethod, setInputMethod] = useState<'paste' | 'upload'>('paste');

  const handleLoadQuiz = () => {
    const validation = validateQuizJson(jsonInput);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    try {
      const quiz = parseQuiz(jsonInput);
      setErrors([]);
      onQuizLoad(quiz);
    } catch {
      setErrors(['Failed to parse quiz. Please check your JSON format.']);
    }
  };

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const basicSampleJson = `{
  "quizId": "sample-quiz-1",
  "title": "Sample Quiz",
  "mode": "practice",
  "theme": {
    "darkMode": false,
    "primaryColor": "#6366f1"
  },
  "sections": [
    {
      "type": "multiple_choice_single",
      "title": "Multiple Choice Questions",
      "questions": [
        {
          "id": "mcq1",
          "question": "What is the capital of France?",
          "options": ["London", "Berlin", "Paris", "Madrid"],
          "correctAnswer": "Paris",
          "optionFeedback": {
            "London": "London is the capital of the UK",
            "Berlin": "Berlin is the capital of Germany",
            "Madrid": "Madrid is the capital of Spain"
          },
          "hint": "It's known as the City of Lights",
          "explanation": "Paris is the capital city of France.",
          "points": 10
        }
      ]
    },
    {
      "type": "multiple_choice_multiple",
      "title": "Multi-Select Questions",
      "questions": [
        {
          "id": "ms1",
          "question": "Select all verbs:",
          "options": ["run", "quickly", "jump", "beautiful"],
          "correctAnswers": ["run", "jump"],
          "optionFeedback": {
            "quickly": "This is an adverb",
            "beautiful": "This is an adjective"
          },
          "explanation": "Only 'run' and 'jump' are verbs",
          "points": 10
        }
      ]
    },
    {
      "type": "matching",
      "title": "Matching Questions",
      "questions": [
        {
          "id": "match1",
          "question": "Match the countries with their capitals:",
          "pairs": {
            "France": "Paris",
            "Germany": "Berlin",
            "Spain": "Madrid"
          },
          "explanation": "These are the capital cities of European countries.",
          "points": 15
        }
      ]
    }
  ]
}`;

  const advancedSampleJson = `{
  "quizId": "advanced-quiz-1",
  "title": "Advanced Question Types Demo",
  "mode": "practice",
  "theme": {
    "darkMode": true,
    "primaryColor": "#10b981"
  },
  "settings": {
    "showHints": true,
    "instantFeedback": true,
    "partialCredit": true
  },
  "sections": [
    {
      "type": "fill_in_blank",
      "title": "Fill in the Blanks",
      "questions": [
        {
          "id": "fib1",
          "question": "She ___ to school and ___ her homework.",
          "blanks": [
            { "options": ["go", "goes", "going"], "correctAnswer": "goes" },
            { "options": ["finish", "finishes", "finished"], "correctAnswer": "finishes" }
          ],
          "hint": "Present simple tense, third person singular",
          "explanation": "Both verbs must agree with third person singular",
          "points": 10
        }
      ]
    },
    {
      "type": "ordering",
      "title": "Ordering Questions",
      "questions": [
        {
          "id": "order1",
          "question": "Arrange the words to form a correct sentence:",
          "items": ["school", "She", "goes", "to", "every day"],
          "correctOrder": ["She", "goes", "to", "school", "every day"],
          "hint": "Start with the subject",
          "explanation": "Correct English sentence structure: Subject + Verb + Object",
          "points": 10
        }
      ]
    },
    {
      "type": "word_bank",
      "title": "Word Bank",
      "questions": [
        {
          "id": "wb1",
          "question": "The ___ jumped over the lazy ___.",
          "blanks": [
            { "correctAnswer": "fox" },
            { "correctAnswer": "dog" }
          ],
          "wordBank": ["fox", "dog", "cat", "mouse"],
          "hint": "Think of a famous pangram",
          "explanation": "The quick brown fox jumped over the lazy dog.",
          "points": 10
        }
      ]
    },
    {
      "type": "reading_comprehension",
      "title": "Reading Comprehension",
      "questions": [
        {
          "id": "rc1",
          "question": "Read the passage and answer the questions",
          "passage": "Marie Curie was a physicist and chemist who conducted pioneering research on radioactivity. She was the first woman to win a Nobel Prize and remains the only person to win Nobel Prizes in two different sciences (Physics and Chemistry).",
          "subQuestions": [
            {
              "id": "rc1-q1",
              "question": "What field did Marie Curie research?",
              "options": ["Biology", "Radioactivity", "Astronomy", "Mathematics"],
              "correctAnswer": "Radioactivity",
              "explanation": "The passage states she researched radioactivity",
              "points": 5
            },
            {
              "id": "rc1-q2",
              "question": "How many Nobel Prizes did she win?",
              "options": ["One", "Two", "Three", "Four"],
              "correctAnswer": "Two",
              "explanation": "She won prizes in Physics and Chemistry",
              "points": 5
            }
          ],
          "explanation": "Marie Curie was a groundbreaking scientist",
          "points": 10
        }
      ]
    },
    {
      "type": "highlight_word",
      "title": "Highlight Words",
      "questions": [
        {
          "id": "hw1",
          "question": "Select all the nouns in this sentence:",
          "sentence": "The quick brown fox jumps over the lazy dog",
          "words": ["The", "quick", "brown", "fox", "jumps", "over", "the", "lazy", "dog"],
          "correctWords": ["fox", "dog"],
          "explanation": "Fox and dog are the nouns in this sentence",
          "points": 10
        }
      ]
    },
    {
      "type": "error_identification",
      "title": "Error Identification",
      "questions": [
        {
          "id": "ei1",
          "question": "Find and correct the error in this sentence:",
          "sentence": "She go to school every day.",
          "errorWord": "go",
          "correction": "goes",
          "hint": "Check subject-verb agreement",
          "explanation": "Third person singular requires 'goes'",
          "points": 10
        }
      ]
    }
  ]
}`;

  const mathSampleJson = `{
  "quizId": "math-demo-1",
  "title": "Math Rendering Demo",
  "mode": "practice",
  "settings": { "showHints": true, "instantFeedback": true },
  "sections": [
    {
      "type": "multiple_choice_single",
      "title": "Algebra & Calculus",
      "questions": [
        {
          "id": "math1",
          "question": "Solve for $x$: $x^2 - 5x + 6 = 0$",
          "options": ["$x = 2$ or $x = 3$", "$x = 1$ or $x = 6$", "$x = -2$ or $x = -3$", "$x = 0$ or $x = 5$"],
          "correctAnswer": "$x = 2$ or $x = 3$",
          "hint": "Factor the quadratic: $(x - a)(x - b) = 0$",
          "explanation": "Factoring gives $(x-2)(x-3)=0$, so $x=2$ or $x=3$.",
          "points": 10
        },
        {
          "id": "math2",
          "question": "Evaluate: $$\\\\int_0^1 2x \\\\, dx$$",
          "options": ["$0$", "$1$", "$2$", "$\\\\frac{1}{2}$"],
          "correctAnswer": "$1$",
          "hint": "Use the power rule: $\\\\int x^n dx = \\\\frac{x^{n+1}}{n+1}$",
          "explanation": "$$\\\\int_0^1 2x \\\\, dx = [x^2]_0^1 = 1 - 0 = 1$$",
          "points": 10
        },
        {
          "id": "math3",
          "question": "What is $\\\\lim_{x \\\\to 0} \\\\frac{\\\\sin x}{x}$?",
          "options": ["$0$", "$1$", "$\\\\infty$", "Undefined"],
          "correctAnswer": "$1$",
          "hint": "This is a famous limit. Try L'Hôpital's rule.",
          "explanation": "By L'Hôpital's rule: $\\\\lim_{x \\\\to 0} \\\\frac{\\\\sin x}{x} = \\\\lim_{x \\\\to 0} \\\\frac{\\\\cos x}{1} = 1$",
          "points": 10
        }
      ]
    },
    {
      "type": "numeric",
      "title": "Calculations",
      "questions": [
        {
          "id": "math4",
          "question": "Calculate: $\\\\frac{d}{dx}(3x^3 + 2x)$ at $x = 1$",
          "correctAnswer": 11,
          "tolerance": 0,
          "hint": "Find $f'(x) = 9x^2 + 2$, then substitute $x=1$",
          "explanation": "$f'(x) = 9x^2 + 2$. At $x=1$: $f'(1) = 9(1)^2 + 2 = 11$",
          "points": 10
        }
      ]
    },
    {
      "type": "true_false",
      "title": "True or False",
      "questions": [
        {
          "id": "math5",
          "question": "The determinant of $\\\\begin{bmatrix} 1 & 2 \\\\\\\\ 3 & 4 \\\\end{bmatrix}$ is $-2$.",
          "correctAnswer": true,
          "hint": "For a $2 \\\\times 2$ matrix, det $= ad - bc$",
          "explanation": "det $= (1)(4) - (2)(3) = 4 - 6 = -2$. Correct!",
          "points": 10
        }
      ]
    },
    {
      "type": "short_answer",
      "title": "Short Answer",
      "questions": [
        {
          "id": "math6",
          "question": "Simplify: $\\\\sqrt{50}$. Write your answer in the form $a\\\\sqrt{b}$.",
          "correctAnswers": ["5\\u221a2", "5sqrt(2)"],
          "caseSensitive": false,
          "hint": "$50 = 25 \\\\times 2$",
          "explanation": "$\\\\sqrt{50} = \\\\sqrt{25 \\\\times 2} = 5\\\\sqrt{2}$",
          "points": 10
        }
      ]
    }
  ]
}`;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 transition-colors duration-300">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
            <FileJson className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-2">JsonQuizzz</h1>
          <p className="text-muted-foreground">
            Paste your quiz JSON below to start practicing
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Quiz JSON Input</CardTitle>
            <CardDescription>
              Paste JSON or upload a file to start your quiz
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs value={inputMethod} onValueChange={(v) => setInputMethod(v as 'paste' | 'upload')}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="paste">Paste JSON</TabsTrigger>
                <TabsTrigger value="upload">Upload File</TabsTrigger>
              </TabsList>
              
              <TabsContent value="paste" className="space-y-4 mt-4">
                <Textarea
                  placeholder="Paste your quiz JSON here..."
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  className="min-h-[300px] font-mono text-sm"
                />

                {errors.length > 0 && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <ul className="list-disc list-inside space-y-1">
                        {errors.map((error, idx) => (
                          <li key={idx}>{error}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}

                <Button 
                  onClick={handleLoadQuiz} 
                  className="w-full"
                  disabled={!jsonInput.trim()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Load Quiz
                </Button>
              </TabsContent>
              
              <TabsContent value="upload" className="mt-4">
                <FileUpload onQuizLoad={onQuizLoad} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        
        {/* Help Links */}
        <div className="text-center flex flex-col items-center gap-1">
          <Button variant="link" asChild className="text-muted-foreground">
            <Link to="/faq">
              <HelpCircle className="h-4 w-4 mr-2" />
              Need help? Check our FAQ
            </Link>
          </Button>
          <Button variant="link" asChild className="text-muted-foreground">
            <Link to="/how-to-use">
              <BookOpen className="h-4 w-4 mr-2" />
              How to Use JsonQuizzz
            </Link>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Sample JSON Templates</CardTitle>
            <CardDescription>
              Copy examples to understand the format
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">Basic Types</TabsTrigger>
                <TabsTrigger value="advanced">Advanced Types</TabsTrigger>
                <TabsTrigger value="math">Math / LaTeX</TabsTrigger>
              </TabsList>
              <TabsContent value="basic" className="space-y-4">
                <div className="relative">
                  <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-xs max-h-[400px]">
                    {basicSampleJson}
                  </pre>
                  <Button
                    variant="outline"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={() => handleCopy(basicSampleJson)}
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setJsonInput(basicSampleJson)}
                >
                  Use Basic Sample
                </Button>
              </TabsContent>
              <TabsContent value="advanced" className="space-y-4">
                <div className="relative">
                  <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-xs max-h-[400px]">
                    {advancedSampleJson}
                  </pre>
                  <Button
                    variant="outline"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={() => handleCopy(advancedSampleJson)}
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setJsonInput(advancedSampleJson)}
                >
                  Use Advanced Sample
                </Button>
              </TabsContent>
              <TabsContent value="math" className="space-y-4">
                <div className="relative">
                  <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-xs max-h-[400px]">
                    {mathSampleJson}
                  </pre>
                  <Button
                    variant="outline"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={() => handleCopy(mathSampleJson)}
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setJsonInput(mathSampleJson)}
                >
                  Use Math Sample
                </Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Supported Question Types */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Supported Question Types</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
              {[
                'multiple_choice_single',
                'multiple_choice_multiple',
                'multiple_choice_image',
                'true_false',
                'numeric',
                'short_answer',
                'matching',
                'fill_in_blank',
                'word_bank',
                'ordering',
                'error_identification',
                'reading_comprehension',
                'highlight_word',
                'audio',
                'picture',
                'video',
                'multi_part',
                'crossword',
              ].map((type) => (
                <code key={type} className="bg-muted px-2 py-1 rounded text-xs">
                  {type}
                </code>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
