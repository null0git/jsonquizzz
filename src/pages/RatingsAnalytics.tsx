import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { SEO } from '@/components/SEO';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Star, Users, TrendingUp, MessageSquare } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell,
} from 'recharts';

interface Rating {
  id: string;
  student_name: string;
  email: string;
  rating: number;
  feedback: string | null;
  created_at: string;
}

const STAR_COLORS = ['hsl(0 84% 60%)', 'hsl(25 95% 53%)', 'hsl(45 93% 47%)', 'hsl(80 60% 50%)', 'hsl(142 71% 45%)'];

export default function RatingsAnalytics() {
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('ratings')
        .select('*')
        .order('created_at', { ascending: true });
      if (data) setRatings(data as Rating[]);
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) {
    return (
      <ThemeProvider>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <p className="text-muted-foreground animate-pulse">Loading analytics...</p>
        </div>
      </ThemeProvider>
    );
  }

  const totalRatings = ratings.length;
  const avgRating = totalRatings > 0
    ? Math.round((ratings.reduce((s, r) => s + r.rating, 0) / totalRatings) * 100) / 100
    : 0;
  const feedbackCount = ratings.filter(r => r.feedback?.trim()).length;
  const feedbackPercent = totalRatings > 0 ? Math.round((feedbackCount / totalRatings) * 100) : 0;

  // Distribution data
  const distribution = [1, 2, 3, 4, 5].map(star => ({
    star: `${star} ★`,
    count: ratings.filter(r => r.rating === star).length,
    fill: STAR_COLORS[star - 1],
  }));

  // Pie data
  const pieData = distribution.filter(d => d.count > 0);

  // Trend over time (group by date)
  const trendMap = new Map<string, { sum: number; count: number }>();
  ratings.forEach(r => {
    const date = new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const existing = trendMap.get(date) || { sum: 0, count: 0 };
    existing.sum += r.rating;
    existing.count += 1;
    trendMap.set(date, existing);
  });
  const trendData = Array.from(trendMap.entries()).map(([date, { sum, count }]) => ({
    date,
    avg: Math.round((sum / count) * 100) / 100,
    count,
  }));

  // Recent reviews
  const recentReviews = [...ratings].reverse().slice(0, 8);

  return (
    <ThemeProvider>
      <SEO
        canonicalUrl="/ratings-analytics"
        title="Ratings Analytics | JsonQuizzz"
        description="View detailed analytics and insights from student ratings and feedback."
      />
      <div className="min-h-screen bg-background transition-colors duration-300">
        {/* Header */}
        <div className="border-b bg-card sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" asChild className="rounded-full">
                <Link to="/"><ArrowLeft className="h-5 w-5" /></Link>
              </Button>
              <h1 className="text-lg sm:text-xl font-bold">Ratings Analytics</h1>
            </div>
            <DarkModeToggle />
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
          {/* Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={<Users className="h-5 w-5" />} label="Total Ratings" value={totalRatings} />
            <StatCard
              icon={<Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />}
              label="Average Rating"
              value={avgRating.toFixed(1)}
              sub="/ 5.0"
            />
            <StatCard icon={<MessageSquare className="h-5 w-5" />} label="With Feedback" value={`${feedbackPercent}%`} sub={`${feedbackCount} reviews`} />
            <StatCard
              icon={<TrendingUp className="h-5 w-5" />}
              label="5-Star Rate"
              value={totalRatings > 0 ? `${Math.round((distribution[4].count / totalRatings) * 100)}%` : '0%'}
              sub={`${distribution[4].count} ratings`}
            />
          </div>

          {/* Charts Row */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Distribution Bar Chart */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Rating Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                {totalRatings === 0 ? (
                  <p className="text-muted-foreground text-sm text-center py-10">No ratings yet</p>
                ) : (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={distribution}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="star" className="text-xs" />
                      <YAxis allowDecimals={false} className="text-xs" />
                      <Tooltip
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
                      />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {distribution.map((entry, i) => (
                          <Cell key={i} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Pie Chart */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Rating Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                {totalRatings === 0 ? (
                  <p className="text-muted-foreground text-sm text-center py-10">No ratings yet</p>
                ) : (
                  <div className="flex items-center gap-4">
                    <ResponsiveContainer width="60%" height={250}>
                      <PieChart>
                        <Pie data={pieData} dataKey="count" nameKey="star" cx="50%" cy="50%" outerRadius={90} strokeWidth={2}>
                          {pieData.map((entry, i) => (
                            <Cell key={i} fill={entry.fill} stroke="hsl(var(--background))" />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-2">
                      {distribution.map((d, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: d.fill }} />
                          <span className="text-foreground">{d.star}</span>
                          <span className="text-muted-foreground">({d.count})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Trend Line Chart */}
          {trendData.length > 1 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Rating Trend Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="date" className="text-xs" />
                    <YAxis domain={[0, 5]} className="text-xs" />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
                    />
                    <Line type="monotone" dataKey="avg" stroke="hsl(45 93% 47%)" strokeWidth={2} dot={{ fill: 'hsl(45 93% 47%)', r: 4 }} name="Avg Rating" />
                    <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: 'hsl(var(--primary))', r: 4 }} name="# Ratings" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Recent Reviews Table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Recent Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              {recentReviews.length === 0 ? (
                <p className="text-muted-foreground text-sm text-center py-6">No reviews yet</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="py-2 pr-4">Name</th>
                        <th className="py-2 pr-4">Rating</th>
                        <th className="py-2 pr-4 hidden sm:table-cell">Feedback</th>
                        <th className="py-2">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentReviews.map(r => (
                        <tr key={r.id} className="border-b last:border-0">
                          <td className="py-2.5 pr-4 font-medium text-foreground">{r.student_name}</td>
                          <td className="py-2.5 pr-4">
                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map(s => (
                                <Star key={s} className={`h-3.5 w-3.5 ${s <= r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/30'}`} />
                              ))}
                            </div>
                          </td>
                          <td className="py-2.5 pr-4 text-muted-foreground max-w-[300px] truncate hidden sm:table-cell">
                            {r.feedback || '—'}
                          </td>
                          <td className="py-2.5 text-muted-foreground whitespace-nowrap">
                            {new Date(r.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </ThemeProvider>
  );
}

function StatCard({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string | number; sub?: string }) {
  return (
    <Card>
      <CardContent className="p-4 flex items-start gap-3">
        <div className="p-2 rounded-lg bg-muted flex-shrink-0">{icon}</div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-xl font-bold text-foreground">
            {value}
            {sub && <span className="text-xs font-normal text-muted-foreground ml-1">{sub}</span>}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
