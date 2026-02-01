import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FileJson, Upload, AlertCircle } from 'lucide-react';
import { validateQuizJson, parseQuiz } from '@/lib/quiz-validator';
import type { Quiz } from '@/types/quiz';

interface JsonInputProps {
  onQuizLoad: (quiz: Quiz) => void;
}

export function JsonInput({ onQuizLoad }: JsonInputProps) {
  const [jsonInput, setJsonInput] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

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

  const sampleJson = `{
  "quizId": "sample-quiz-1",
  "title": "Sample Quiz",
  "mode": "practice",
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
          "explanation": "Paris is the capital city of France.",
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

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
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
              Paste a valid quiz JSON following the required structure
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Sample JSON Structure</CardTitle>
            <CardDescription>
              Copy this example to understand the format
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-xs">
              {sampleJson}
            </pre>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => setJsonInput(sampleJson)}
            >
              Use Sample Quiz
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
