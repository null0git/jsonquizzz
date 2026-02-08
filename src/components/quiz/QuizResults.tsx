import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Trophy, CheckCircle2, XCircle, RotateCcw, Home, BarChart3, Share2, FileDown, Printer } from 'lucide-react';
import type { QuizResult } from '@/types/quiz';
import type { QuizAnalytics } from '@/hooks/useQuizAnalytics';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { useNavigate } from 'react-router-dom';
import { exportToPDF, downloadAsPDF } from '@/lib/pdf-export';

interface QuizResultsProps {
  results: QuizResult;
  onReset: () => void;
  analytics?: QuizAnalytics | null;
  getFormattedTime?: (ms: number) => string;
  onShare?: () => void;
}

export function QuizResults({ results, onReset, analytics, getFormattedTime, onShare }: QuizResultsProps) {
  const navigate = useNavigate();
  const [studentName, setStudentName] = useState('');
  const [showExportDialog, setShowExportDialog] = useState(false);
  const percentage = Math.round((results.earnedPoints / results.totalPoints) * 100);

  const getGrade = () => {
    if (percentage >= 90) return { grade: 'A', color: 'text-green-600 dark:text-green-400' };
    if (percentage >= 80) return { grade: 'B', color: 'text-green-500 dark:text-green-400' };
    if (percentage >= 70) return { grade: 'C', color: 'text-yellow-500 dark:text-yellow-400' };
    if (percentage >= 60) return { grade: 'D', color: 'text-orange-500 dark:text-orange-400' };
    return { grade: 'F', color: 'text-destructive' };
  };

  const handlePrint = () => {
    exportToPDF({
      results,
      analytics,
      studentName: studentName || undefined,
      includeAnalytics: true,
      includeDetailedBreakdown: true,
    });
    setShowExportDialog(false);
  };

  const handleDownload = () => {
    downloadAsPDF({
      results,
      analytics,
      studentName: studentName || undefined,
      includeAnalytics: true,
      includeDetailedBreakdown: true,
    });
    setShowExportDialog(false);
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
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{results.correctCount}</p>
                <p className="text-sm text-muted-foreground">Correct</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-destructive">{results.incorrectCount}</p>
                <p className="text-sm text-muted-foreground">Incorrect</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs for Results and Analytics */}
        <Tabs defaultValue="breakdown" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="breakdown">Section Breakdown</TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="breakdown" className="mt-4">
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
                      <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                        <CheckCircle2 className="h-4 w-4" />
                        {section.correctCount} correct
                      </span>
                      <span className="flex items-center gap-1 text-destructive">
                        <XCircle className="h-4 w-4" />
                        {section.incorrectCount} incorrect
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="mt-4">
            {analytics && getFormattedTime ? (
              <AnalyticsDashboard 
                analytics={analytics} 
                getFormattedTime={getFormattedTime} 
              />
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Analytics data not available for this session.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        <div className="flex flex-wrap gap-4">
          <Button 
            variant="outline" 
            className="flex-1 min-w-[140px]"
            onClick={() => navigate('/')}
          >
            <Home className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
          
          {/* Export/Print Dialog */}
          <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex-1 min-w-[140px]">
                <FileDown className="h-4 w-4 mr-2" />
                Export Results
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Export Quiz Results</DialogTitle>
                <DialogDescription>
                  Download or print your quiz results with detailed analytics.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="student-name">Student Name (Optional)</Label>
                  <Input
                    id="student-name"
                    placeholder="Enter your name..."
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Your name will appear on the exported document.
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button onClick={handlePrint} className="flex-1 gap-2">
                    <Printer className="h-4 w-4" />
                    Print
                  </Button>
                  <Button onClick={handleDownload} variant="outline" className="flex-1 gap-2">
                    <FileDown className="h-4 w-4" />
                    Download
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          
          {onShare && (
            <Button 
              variant="outline" 
              className="flex-1 min-w-[140px]"
              onClick={onShare}
            >
              <Share2 className="h-4 w-4 mr-2" />
              Share Quiz
            </Button>
          )}
          <Button 
            className="flex-1 min-w-[140px]"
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
