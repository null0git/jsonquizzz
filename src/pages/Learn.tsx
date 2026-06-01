import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SEO } from "@/components/SEO";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { BookOpen, Search, GraduationCap, ArrowLeft } from "lucide-react";

interface Course {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  difficulty: string;
  duration_minutes: number;
  tags: string[];
  categories: string[];
  is_featured: boolean;
  created_at: string;
}

export default function Learn() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [difficulty, setDifficulty] = useState<string>("all");

  useEffect(() => {
    supabase
      .from("courses")
      .select("id,slug,title,description,thumbnail_url,difficulty,duration_minutes,tags,categories,is_featured,created_at")
      .eq("status", "published")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setCourses((data as Course[]) || []);
        setLoading(false);
      });
  }, []);

  const filtered = courses.filter((c) => {
    if (difficulty !== "all" && c.difficulty !== difficulty) return false;
    if (!q.trim()) return true;
    const needle = q.toLowerCase();
    return (
      c.title.toLowerCase().includes(needle) ||
      (c.description || "").toLowerCase().includes(needle) ||
      c.tags.some((t) => t.toLowerCase().includes(needle))
    );
  });

  const featured = filtered.filter((c) => c.is_featured);
  const rest = filtered.filter((c) => !c.is_featured);

  return (
    <>
      <SEO
        canonicalUrl="/learn"
        title="Learn — Free Courses & Lessons"
        description="Browse free interactive courses on JsonQuizzz. Learn with structured lessons and embedded quizzes. No signup required."
      />
      <div className="min-h-screen bg-background">
        <div className="border-b bg-background/80 backdrop-blur sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2 flex items-center justify-between gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to="/"><ArrowLeft className="h-4 w-4 sm:mr-1" /><span className="hidden sm:inline">Home</span></Link>
            </Button>
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              <span className="font-semibold">Learn</span>
            </div>
            <DarkModeToggle />
          </div>
        </div>

        <header className="max-w-6xl mx-auto px-3 sm:px-4 pt-8 pb-4">
          <h1 className="text-2xl sm:text-3xl font-bold">Browse courses</h1>
          <p className="text-muted-foreground mt-1">Learn directly on the platform. Free, no signup.</p>
        </header>

        <div className="max-w-6xl mx-auto px-3 sm:px-4 pb-4 flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search courses…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
          </div>
          <div className="flex gap-2">
            {["all","beginner","intermediate","advanced"].map((d) => (
              <Button key={d} size="sm" variant={difficulty === d ? "default" : "outline"} onClick={() => setDifficulty(d)} className="capitalize">
                {d}
              </Button>
            ))}
          </div>
        </div>

        <main className="max-w-6xl mx-auto px-3 sm:px-4 pb-12 space-y-8">
          {loading ? (
            <div className="text-center text-muted-foreground py-20">Loading courses…</div>
          ) : filtered.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center text-muted-foreground">
                <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-50" />
                No courses available yet. Check back soon!
              </CardContent>
            </Card>
          ) : (
            <>
              {featured.length > 0 && (
                <section>
                  <h2 className="text-lg font-semibold mb-3">Featured</h2>
                  <Grid courses={featured} />
                </section>
              )}
              <section>
                <h2 className="text-lg font-semibold mb-3">All courses</h2>
                <Grid courses={rest.length ? rest : filtered} />
              </section>
            </>
          )}
        </main>
      </div>
    </>
  );
}

function Grid({ courses }: { courses: Course[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {courses.map((c) => (
        <a key={c.id} href={`/learn/${c.slug}`} className="group">
          <Card className="overflow-hidden h-full transition-shadow hover:shadow-md">
            <div className="aspect-video bg-muted overflow-hidden">
              {c.thumbnail_url ? (
                <img src={c.thumbnail_url} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  <BookOpen className="h-10 w-10 opacity-40" />
                </div>
              )}
            </div>
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="secondary" className="capitalize">{c.difficulty}</Badge>
                {c.duration_minutes > 0 && (
                  <span className="text-xs text-muted-foreground">{c.duration_minutes} min</span>
                )}
              </div>
              <h3 className="font-semibold leading-tight group-hover:text-primary transition-colors">{c.title}</h3>
              {c.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">{c.description}</p>
              )}
            </CardContent>
          </Card>
        </a>
      ))}
    </div>
  );
}
