import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { 
  Clock, 
  Target, 
  CheckCircle2, 
  XCircle, 
  TrendingUp,
  BarChart3,
  Timer,
  Trophy
} from 'lucide-react';
import type { QuizAnalytics } from '@/hooks/useQuizAnalytics';

interface AnalyticsDashboardProps {
  analytics: QuizAnalytics;
  getFormattedTime: (ms: number) => string;
}

export function AnalyticsDashboard({ analytics, getFormattedTime }: AnalyticsDashboardProps) {
  const scorePercentage = analytics.totalPoints > 0 
    ? (analytics.earnedPoints / analytics.totalPoints) * 100 
    : 0;

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreGrade = (score: number) => {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  };

  return (
    <div className="space-y-6">
      {/* Main Score Card */}
      <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/20 rounded-full">
                <Trophy className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Final Score</p>
                <p className={`text-4xl font-bold ${getScoreColor(scorePercentage)}`}>
                  {scorePercentage.toFixed(1)}%
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className={`text-6xl font-bold ${getScoreColor(scorePercentage)}`}>
                {getScoreGrade(scorePercentage)}
              </div>
              <p className="text-sm text-muted-foreground">
                {analytics.earnedPoints} / {analytics.totalPoints} points
              </p>
            </div>
          </div>
          <Progress value={scorePercentage} className="h-3" />
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Total Time</span>
            </div>
            <p className="text-2xl font-bold">
              {getFormattedTime(analytics.totalTimeSpent)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-2">
              <Timer className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Avg per Question</span>
            </div>
            <p className="text-2xl font-bold">
              {getFormattedTime(analytics.averageTimePerQuestion)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span className="text-xs text-muted-foreground">Correct</span>
            </div>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {analytics.correctAnswers}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-2">
              <XCircle className="h-4 w-4 text-red-500" />
              <span className="text-xs text-muted-foreground">Incorrect</span>
            </div>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">
              {analytics.incorrectAnswers}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <BarChart3 className="h-5 w-5" />
            Performance Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Completion Rate</span>
            </div>
            <div className="flex items-center gap-2">
              <Progress value={analytics.completionRate} className="w-32 h-2" />
              <span className="text-sm font-medium w-12 text-right">
                {analytics.completionRate.toFixed(0)}%
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Accuracy Rate</span>
            </div>
            <div className="flex items-center gap-2">
              <Progress 
                value={analytics.completedQuestions > 0 
                  ? (analytics.correctAnswers / analytics.completedQuestions) * 100 
                  : 0
                } 
                className="w-32 h-2" 
              />
              <span className="text-sm font-medium w-12 text-right">
                {analytics.completedQuestions > 0 
                  ? ((analytics.correctAnswers / analytics.completedQuestions) * 100).toFixed(0)
                  : 0
                }%
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Points Earned</span>
            </div>
            <div className="flex items-center gap-2">
              <Progress value={scorePercentage} className="w-32 h-2" />
              <span className="text-sm font-medium w-12 text-right">
                {analytics.earnedPoints}/{analytics.totalPoints}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Question Details */}
      {analytics.questionsAnalytics.size > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5" />
              Time per Question
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Array.from(analytics.questionsAnalytics.entries()).map(([id, qa], index) => (
                <div key={id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground w-8">Q{index + 1}</span>
                    {qa.isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    <span className="text-sm">
                      {qa.pointsEarned}/{qa.maxPoints} pts
                    </span>
                  </div>
                  <span className="text-sm font-mono text-muted-foreground">
                    {getFormattedTime(qa.timeSpent)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
