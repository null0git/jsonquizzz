import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { Trophy, CheckCircle2, XCircle, RotateCcw, Home, BarChart3, FileDown, Printer } from 'lucide-react';
import type { QuizResult } from '@/types/quiz';
import type { QuizAnalytics } from '@/hooks/useQuizAnalytics';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { Leaderboard } from './Leaderboard';
import { useNavigate } from 'react-router-dom';
import { exportToPDF, downloadAsPDF } from '@/lib/pdf-export';
import { submitLeaderboardEntry } from '@/lib/quiz-storage';
import { useToast } from '@/hooks/use-toast';

interface QuizResultsProps {
  results: QuizResult;
  onReset: () => void;
  analytics?: QuizAnalytics | null;
  getFormattedTime?: (ms: number) => string;
  shareId?: string;
}

export function QuizResults({ results, onReset, analytics, getFormattedTime, shareId }: QuizResultsProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [studentName, setStudentName] = useState('');
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [submittedToLeaderboard, setSubmittedToLeaderboard] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const percentage = Math.round((results.earnedPoints / results.totalPoints) * 100);

  const getGrade = () => {
    if (percentage >= 90) return { grade: 'A', color: 'text-green-600 dark:text-green-400' };
    if (percentage >= 80) return { grade: 'B', color: 'text-green-500 dark:text-green-400' };
    if (percentage >= 70) return { grade: 'C', color: 'text-yellow-500 dark:text-yellow-400' };
    if (percentage >= 60) return { grade: 'D', color: 'text-orange-500 dark:text-orange-400' };
    return { grade: 'F', color: 'text-destructive' };
  };

  const handleSubmitToLeaderboard = async () => {
    if (!shareId || !studentName.trim()) return;
    setIsSubmitting(true);
    const totalQuestions = results.sections.reduce((sum, s) => sum + s.results.length, 0);
    const success = await submitLeaderboardEntry({
      shareId,
      studentName: studentName.trim(),
      scorePercent: percentage,
      earnedPoints: results.earnedPoints,
      totalPoints: results.totalPoints,
      correctCount: results.correctCount,
      totalQuestions,
      timeSpentMs: analytics?.totalTimeSpent,
    });
    setIsSubmitting(false);
    if (success) {
      setSubmittedToLeaderboard(true);
      toast({ title: 'Score submitted!', description: 'Your score has been added to the leaderboard.' });
    } else {
      toast({ title: 'Error', description: 'Failed to submit score. Please try again.', variant: 'destructive' });
    }
  };

  const handlePrint = () => {
    exportToPDF({ results, analytics, studentName: studentName || undefined, includeAnalytics: true, includeDetailedBreakdown: true });
    setShowExportDialog(false);
  };

  const handleDownload = () => {
    downloadAsPDF({ results, analytics, studentName: studentName || undefined, includeAnalytics: true, includeDetailedBreakdown: true });
    setShowExportDialog(false);
  };

  const { grade, color } = getGrade();

  return (
    <div className="min-h-screen bg-background p-3 sm:p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
        {/* Score Card */}
        <Card className="text-center">
          <CardHeader className="pb-2 sm:pb-4">
            <div className="mx-auto mb-2 sm:mb-4">
              <Trophy className="h-12 w-12 sm:h-16 sm:w-16 text-yellow-500" />
            </div>
            <CardTitle className="text-xl sm:text-2xl">Quiz Complete!</CardTitle>
            <p className="text-muted-foreground text-sm">{results.quizTitle}</p>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="flex justify-center gap-6 sm:gap-8">
              <div className="text-center">
                <p className={`text-4xl sm:text-5xl font-bold ${color}`}>{grade}</p>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">Grade</p>
              </div>
              <div className="text-center">
                <p className="text-4xl sm:text-5xl font-bold">{percentage}%</p>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">Score</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-4 py-2 sm:py-4">
              <div className="text-center">
                <p className="text-lg sm:text-2xl font-bold text-primary">{results.earnedPoints}/{results.totalPoints}</p>
                <p className="text-xs sm:text-sm text-muted-foreground">Points</p>
              </div>
              <div className="text-center">
                <p className="text-lg sm:text-2xl font-bold text-green-600 dark:text-green-400">{results.correctCount}</p>
                <p className="text-xs sm:text-sm text-muted-foreground">Correct</p>
              </div>
              <div className="text-center">
                <p className="text-lg sm:text-2xl font-bold text-destructive">{results.incorrectCount}</p>
                <p className="text-xs sm:text-sm text-muted-foreground">Incorrect</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Leaderboard submission */}
        {shareId && !submittedToLeaderboard && (
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <Label htmlFor="leaderboard-name" className="text-sm mb-1 block">Enter your name for the leaderboard</Label>
                  <Input
                    id="leaderboard-name"
                    placeholder="Your name..."
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    maxLength={100}
                  />
                </div>
                <Button
                  onClick={handleSubmitToLeaderboard}
                  disabled={!studentName.trim() || isSubmitting}
                  className="sm:self-end gap-2"
                >
                  <Trophy className="h-4 w-4" />
                  {isSubmitting ? 'Submitting...' : 'Submit Score'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Leaderboard */}
        {shareId && <Leaderboard shareId={shareId} currentStudentName={submittedToLeaderboard ? studentName : undefined} />}

        {/* Tabs */}
        <Tabs defaultValue="breakdown" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="breakdown" className="text-xs sm:text-sm">Breakdown</TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
              <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4" /> Analytics
            </TabsTrigger>
          </TabsList>
          <TabsContent value="breakdown" className="mt-4">
            <Card>
              <CardHeader><CardTitle className="text-lg">Section Breakdown</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {results.sections.map((section, idx) => (
                  <div key={idx} className="p-3 sm:p-4 rounded-lg bg-accent">
                    <div className="flex justify-between items-start mb-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm sm:text-base truncate">{section.sectionTitle}</p>
                        <p className="text-xs text-muted-foreground capitalize">{section.sectionType.replace(/_/g, ' ')}</p>
                      </div>
                      <span className="text-base sm:text-lg font-bold flex-shrink-0 ml-2">{section.earnedPoints}/{section.totalPoints}</span>
                    </div>
                    <div className="flex gap-3 text-xs sm:text-sm">
                      <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                        <CheckCircle2 className="h-3 w-3 sm:h-4 sm:w-4" /> {section.correctCount} correct
                      </span>
                      <span className="flex items-center gap-1 text-destructive">
                        <XCircle className="h-3 w-3 sm:h-4 sm:w-4" /> {section.incorrectCount} incorrect
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="analytics" className="mt-4">
            {analytics && getFormattedTime ? (
              <AnalyticsDashboard analytics={analytics} getFormattedTime={getFormattedTime} />
            ) : (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Analytics not available for this session.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 sm:gap-4">
          <Button variant="outline" className="flex-1 min-w-[100px] text-xs sm:text-sm" onClick={() => navigate('/')}>
            <Home className="h-4 w-4 mr-1 sm:mr-2" /> Home
          </Button>
          <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex-1 min-w-[100px] text-xs sm:text-sm">
                <FileDown className="h-4 w-4 mr-1 sm:mr-2" /> Export
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Export Quiz Results</DialogTitle>
                <DialogDescription>Download or print your results.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="student-name-export">Student Name (Optional)</Label>
                  <Input id="student-name-export" placeholder="Enter your name..." value={studentName} onChange={(e) => setStudentName(e.target.value)} />
                </div>
                <div className="flex gap-3">
                  <Button onClick={handlePrint} className="flex-1 gap-2"><Printer className="h-4 w-4" /> Print</Button>
                  <Button onClick={handleDownload} variant="outline" className="flex-1 gap-2"><FileDown className="h-4 w-4" /> Download</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Button className="flex-1 min-w-[100px] text-xs sm:text-sm" onClick={onReset}>
            <RotateCcw className="h-4 w-4 mr-1 sm:mr-2" /> Try Again
          </Button>
        </div>
      </div>
    </div>
  );
}
