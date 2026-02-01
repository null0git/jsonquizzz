import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, CheckCircle2, XCircle, RotateCcw, Home } from 'lucide-react';
import type { QuizResult } from '@/types/quiz';
import { useNavigate } from 'react-router-dom';

interface QuizResultsProps {
  results: QuizResult;
  onReset: () => void;
}

export function QuizResults({ results, onReset }: QuizResultsProps) {
  const navigate = useNavigate();
  const percentage = Math.round((results.earnedPoints / results.totalPoints) * 100);

  const getGrade = () => {
    if (percentage >= 90) return { grade: 'A', color: 'text-green-600' };
    if (percentage >= 80) return { grade: 'B', color: 'text-green-500' };
    if (percentage >= 70) return { grade: 'C', color: 'text-yellow-500' };
    if (percentage >= 60) return { grade: 'D', color: 'text-orange-500' };
    return { grade: 'F', color: 'text-red-500' };
  };

  const { grade, color } = getGrade();

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <Card className="text-center">
          <CardHeader>
            <div className="mx-auto mb-4">
              <Trophy className="h-16 w-16 text-yellow-500" />
            </div>
            <CardTitle className="text-2xl">Quiz Complete!</CardTitle>
            <p className="text-muted-foreground">{results.quizTitle}</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center gap-8">
              <div className="text-center">
                <p className={`text-5xl font-bold ${color}`}>{grade}</p>
                <p className="text-sm text-muted-foreground mt-1">Grade</p>
              </div>
              <div className="text-center">
                <p className="text-5xl font-bold">{percentage}%</p>
                <p className="text-sm text-muted-foreground mt-1">Score</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 py-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">
                  {results.earnedPoints} / {results.totalPoints}
                </p>
                <p className="text-sm text-muted-foreground">Points</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{results.correctCount}</p>
                <p className="text-sm text-muted-foreground">Correct</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600">{results.incorrectCount}</p>
                <p className="text-sm text-muted-foreground">Incorrect</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Section Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {results.sections.map((section, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-accent">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium">{section.sectionTitle}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {section.sectionType.replace(/_/g, ' ')}
                    </p>
                  </div>
                  <span className="text-lg font-bold">
                    {section.earnedPoints} / {section.totalPoints}
                  </span>
                </div>
                <div className="flex gap-4 text-sm">
                  <span className="flex items-center gap-1 text-green-600">
                    <CheckCircle2 className="h-4 w-4" />
                    {section.correctCount} correct
                  </span>
                  <span className="flex items-center gap-1 text-red-600">
                    <XCircle className="h-4 w-4" />
                    {section.incorrectCount} incorrect
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => navigate('/')}
          >
            <Home className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
          <Button 
            className="flex-1"
            onClick={onReset}
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Try Another Quiz
          </Button>
        </div>
      </div>
    </div>
  );
}
