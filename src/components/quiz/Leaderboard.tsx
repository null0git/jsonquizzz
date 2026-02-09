import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Trophy, Medal, Clock, Users } from 'lucide-react';
import { getLeaderboard } from '@/lib/quiz-storage';

interface LeaderboardProps {
  shareId: string;
  currentStudentName?: string;
}

export function Leaderboard({ shareId, currentStudentName }: LeaderboardProps) {
  const [entries, setEntries] = useState<Awaited<ReturnType<typeof getLeaderboard>>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLeaderboard(shareId).then(data => {
      setEntries(data);
      setLoading(false);
    });
  }, [shareId]);

  const formatTime = (ms: number | null) => {
    if (!ms) return '—';
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return minutes > 0 ? `${minutes}m ${secs}s` : `${secs}s`;
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="h-5 w-5 text-primary" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-muted-foreground" />;
    if (rank === 3) return <Medal className="h-5 w-5 text-accent-foreground" />;
    return <span className="w-5 text-center text-sm font-bold text-muted-foreground">{rank}</span>;
  };

  if (loading) {
    return (
      <Card>
        <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Trophy className="h-5 w-5" />Leaderboard</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-14 w-full" />)}
        </CardContent>
      </Card>
    );
  }

  if (entries.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Trophy className="h-5 w-5" />Leaderboard</CardTitle></CardHeader>
        <CardContent>
          <div className="text-center py-6 text-muted-foreground">
            <Users className="h-10 w-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No scores yet. Be the first!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" />
          Leaderboard
          <Badge variant="secondary" className="ml-auto">{entries.length} attempts</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {entries.map((entry, idx) => {
          const isCurrentUser = currentStudentName && entry.studentName === currentStudentName;
          return (
            <div
              key={entry.id}
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                isCurrentUser
                  ? 'bg-primary/10 border border-primary/20'
                  : 'bg-muted/50 hover:bg-muted'
              }`}
            >
              <div className="flex-shrink-0 w-8 flex justify-center">
                {getRankIcon(idx + 1)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">
                  {entry.studentName}
                  {isCurrentUser && (
                    <Badge variant="outline" className="ml-2 text-xs">You</Badge>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">
                  {entry.correctCount}/{entry.totalQuestions} correct
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-bold text-sm">{entry.scorePercent}%</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                  <Clock className="h-3 w-3" />
                  {formatTime(entry.timeSpentMs)}
                </p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
