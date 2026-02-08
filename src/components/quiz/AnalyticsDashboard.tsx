import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Clock, 
  Target, 
  CheckCircle2, 
  XCircle, 
  TrendingUp,
  TrendingDown,
  BarChart3,
  Timer,
  Trophy,
  Brain,
  Zap,
  BookOpen,
  AlertTriangle,
  Star,
  Lightbulb
} from 'lucide-react';
import type { QuizAnalytics } from '@/hooks/useQuizAnalytics';

interface AnalyticsDashboardProps {
  analytics: QuizAnalytics;
  getFormattedTime: (ms: number) => string;
}

interface StudyInsight {
  type: 'success' | 'warning' | 'tip';
  icon: React.ReactNode;
  title: string;
  description: string;
}

export function AnalyticsDashboard({ analytics, getFormattedTime }: AnalyticsDashboardProps) {
  const scorePercentage = analytics.totalPoints > 0 
    ? (analytics.earnedPoints / analytics.totalPoints) * 100 
    : 0;

  const accuracyRate = analytics.completedQuestions > 0
    ? (analytics.correctAnswers / analytics.completedQuestions) * 100
    : 0;

  const avgTimeSeconds = analytics.averageTimePerQuestion / 1000;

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

  const getPerformanceLevel = (score: number) => {
    if (score >= 90) return { level: 'Excellent', color: 'bg-green-500' };
    if (score >= 80) return { level: 'Very Good', color: 'bg-green-400' };
    if (score >= 70) return { level: 'Good', color: 'bg-yellow-400' };
    if (score >= 60) return { level: 'Satisfactory', color: 'bg-orange-400' };
    if (score >= 50) return { level: 'Needs Work', color: 'bg-orange-500' };
    return { level: 'Review Needed', color: 'bg-red-500' };
  };

  const performance = getPerformanceLevel(scorePercentage);

  // Generate study insights
  const generateInsights = (): StudyInsight[] => {
    const insights: StudyInsight[] = [];

    // Score-based insights
    if (scorePercentage >= 90) {
      insights.push({
        type: 'success',
        icon: <Star className="h-4 w-4" />,
        title: 'Outstanding Performance!',
        description: 'You\'ve demonstrated excellent mastery of this material.'
      });
    } else if (scorePercentage >= 70) {
      insights.push({
        type: 'success',
        icon: <CheckCircle2 className="h-4 w-4" />,
        title: 'Good Job!',
        description: 'You have a solid understanding. Review missed questions to improve further.'
      });
    } else if (scorePercentage >= 50) {
      insights.push({
        type: 'warning',
        icon: <AlertTriangle className="h-4 w-4" />,
        title: 'Room for Improvement',
        description: 'Focus on the concepts you struggled with. Consider reviewing the material again.'
      });
    } else {
      insights.push({
        type: 'warning',
        icon: <BookOpen className="h-4 w-4" />,
        title: 'More Study Recommended',
        description: 'This topic needs more attention. Try breaking it into smaller chunks.'
      });
    }

    // Time-based insights
    if (avgTimeSeconds < 15 && scorePercentage < 80) {
      insights.push({
        type: 'tip',
        icon: <Lightbulb className="h-4 w-4" />,
        title: 'Take Your Time',
        description: 'You answered quickly. Reading questions more carefully might help.'
      });
    } else if (avgTimeSeconds > 120) {
      insights.push({
        type: 'tip',
        icon: <Zap className="h-4 w-4" />,
        title: 'Speed Practice',
        description: 'You took a while per question. Practice can help improve confidence and speed.'
      });
    }

    // Accuracy vs completion
    if (analytics.completionRate < 100) {
      insights.push({
        type: 'warning',
        icon: <Target className="h-4 w-4" />,
        title: 'Incomplete Quiz',
        description: `You completed ${analytics.completionRate.toFixed(0)}% of the questions. Try to answer all questions next time.`
      });
    }

    // Consistency insight
    if (analytics.questionsAnalytics.size > 3) {
      const times = Array.from(analytics.questionsAnalytics.values()).map(q => q.timeSpent);
      const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
      const variance = times.reduce((sum, t) => sum + Math.pow(t - avgTime, 2), 0) / times.length;
      const stdDev = Math.sqrt(variance);
      
      if (stdDev / avgTime > 0.8) {
        insights.push({
          type: 'tip',
          icon: <Brain className="h-4 w-4" />,
          title: 'Variable Pacing',
          description: 'Your time per question varied a lot. This might indicate uncertainty on some topics.'
        });
      }
    }

    return insights.slice(0, 4); // Limit to 4 insights
  };

  const insights = generateInsights();

  // Find fastest and slowest questions
  const questionAnalyticsArray = Array.from(analytics.questionsAnalytics.entries());
  const sortedByTime = [...questionAnalyticsArray].sort((a, b) => a[1].timeSpent - b[1].timeSpent);
  const fastestQuestion = sortedByTime[0];
  const slowestQuestion = sortedByTime[sortedByTime.length - 1];

  // Find weak areas (incorrect questions with high time spent = confusion)
  const weakAreas = questionAnalyticsArray
    .filter(([_, q]) => !q.isCorrect)
    .sort((a, b) => b[1].timeSpent - a[1].timeSpent)
    .slice(0, 3);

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
              <Badge className={`${performance.color} text-white mt-1`}>
                {performance.level}
              </Badge>
            </div>
          </div>
          <Progress value={scorePercentage} className="h-3" />
          <p className="text-sm text-muted-foreground mt-2 text-center">
            {analytics.earnedPoints} / {analytics.totalPoints} points earned
          </p>
        </CardContent>
      </Card>

      {/* Study Insights for Students */}
      {insights.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Brain className="h-5 w-5" />
              Study Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {insights.map((insight, idx) => (
              <div 
                key={idx}
                className={`p-3 rounded-lg border ${
                  insight.type === 'success' 
                    ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' 
                    : insight.type === 'warning'
                    ? 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800'
                    : 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 ${
                    insight.type === 'success' 
                      ? 'text-green-600 dark:text-green-400' 
                      : insight.type === 'warning'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-blue-600 dark:text-blue-400'
                  }`}>
                    {insight.icon}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{insight.title}</p>
                    <p className="text-sm text-muted-foreground">{insight.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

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

      {/* Performance Breakdown */}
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
                value={accuracyRate} 
                className="w-32 h-2" 
              />
              <span className="text-sm font-medium w-12 text-right">
                {accuracyRate.toFixed(0)}%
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

      {/* Speed Analysis */}
      {fastestQuestion && slowestQuestion && questionAnalyticsArray.length > 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Zap className="h-5 w-5" />
              Speed Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium text-green-700 dark:text-green-400">Fastest Answer</span>
                </div>
                <p className="text-xl font-bold">{getFormattedTime(fastestQuestion[1].timeSpent)}</p>
                <p className="text-xs text-muted-foreground">
                  Question {questionAnalyticsArray.findIndex(q => q[0] === fastestQuestion[0]) + 1}
                  {fastestQuestion[1].isCorrect ? ' ✓' : ' ✗'}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingDown className="h-4 w-4 text-amber-600" />
                  <span className="text-sm font-medium text-amber-700 dark:text-amber-400">Slowest Answer</span>
                </div>
                <p className="text-xl font-bold">{getFormattedTime(slowestQuestion[1].timeSpent)}</p>
                <p className="text-xs text-muted-foreground">
                  Question {questionAnalyticsArray.findIndex(q => q[0] === slowestQuestion[0]) + 1}
                  {slowestQuestion[1].isCorrect ? ' ✓' : ' ✗'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Areas for Review */}
      {weakAreas.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BookOpen className="h-5 w-5" />
              Questions to Review
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              These questions took the most time and were answered incorrectly. Focus your review here.
            </p>
            <div className="space-y-2">
              {weakAreas.map(([id, qa], index) => {
                const questionNum = questionAnalyticsArray.findIndex(q => q[0] === id) + 1;
                return (
                  <div 
                    key={id} 
                    className="flex items-center justify-between p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant="destructive">Q{questionNum}</Badge>
                      <div>
                        <p className="text-sm font-medium">Review Priority #{index + 1}</p>
                        <p className="text-xs text-muted-foreground">
                          Time spent: {getFormattedTime(qa.timeSpent)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-destructive">
                        {qa.pointsEarned}/{qa.maxPoints} pts
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Question Details */}
      {analytics.questionsAnalytics.size > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5" />
              Detailed Question Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Array.from(analytics.questionsAnalytics.entries()).map(([id, qa], index) => {
                const timePercentage = analytics.averageTimePerQuestion > 0
                  ? (qa.timeSpent / (analytics.averageTimePerQuestion * 2)) * 100
                  : 50;
                
                return (
                  <div key={id} className="p-3 rounded-lg border bg-muted/50">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <Badge variant={qa.isCorrect ? 'default' : 'destructive'}>
                          Q{index + 1}
                        </Badge>
                        {qa.isCorrect ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                        <span className="text-sm font-medium">
                          {qa.pointsEarned}/{qa.maxPoints} pts
                        </span>
                      </div>
                      <span className="text-sm font-mono text-muted-foreground">
                        {getFormattedTime(qa.timeSpent)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground w-12">Time</span>
                      <Progress value={Math.min(timePercentage, 100)} className="h-1.5 flex-1" />
                      <span className="text-xs text-muted-foreground">
                        {qa.timeSpent < analytics.averageTimePerQuestion ? 'Fast' : 'Slow'}
                      </span>
                    </div>
                    {qa.attempts > 1 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Attempts: {qa.attempts}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
