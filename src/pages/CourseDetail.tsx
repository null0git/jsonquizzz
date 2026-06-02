import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Clock, BookOpen, PlayCircle, CheckCircle2 } from "lucide-react";
import { getCourseProgress, getProgressPercent } from "@/lib/course-progress";

interface Course {
  id: string; slug: string; title: string; description: string | null;
  thumbnail_url: string | null; banner_url: string | null; difficulty: string;
  duration_minutes: number; tags: string[]; categories: string[]; is_featured: boolean;
}
interface Module { id: string; course_id: string; title: string; description: string | null; sort_order: number; }
interface Lesson {
  id: string; module_id: string; title: string; description: string | null;
  duration_minutes: number; sort_order: number; embedded_quiz: any;
}

export default function CourseDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [progressVer, setProgressVer] = useState(0);

  useEffect(() => {
    (async () => {
      if (!slug) return;
      try {
        const { data: c } = await supabase
          .from("courses").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
        if (!c) { setLoading(false); return; }
        setCourse(c as any);

        const { data: mods } = await supabase
          .from("course_modules").select("*").eq("course_id", c.id).order("sort_order");
        const modList = (mods || []) as any as Module[];
        setModules(modList);

        if (modList.length) {
          const { data: ls } = await supabase
            .from("lessons")
            .select("id, module_id, title, description, duration_minutes, sort_order, embedded_quiz")
            .in("module_id", modList.map((m) => m.id))
            .order("sort_order");
          setLessons((ls || []) as any as Lesson[]);
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, [slug]);

  useEffect(() => {
    const onFocus = () => setProgressVer((v) => v + 1);
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Loading course…</div>;
  }
  if (!course) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <Button asChild variant="ghost" size="sm" className="mb-4">
            <Link to="/learn"><ArrowLeft className="h-4 w-4 mr-1" /> Back to Learn</Link>
          </Button>
          <Card><CardContent className="py-12 text-center text-muted-foreground">Course not found.</CardContent></Card>
        </div>
      </div>
    );
  }

  const totalLessons = lessons.length;
  // progressVer is used as cache-buster
  void progressVer;
  const progress = getCourseProgress(course.id);
  const pct = getProgressPercent(course.id, totalLessons);
  const resumeLessonId = progress.lastLessonId
    || lessons.find((l) => !progress.completedLessons.includes(l.id))?.id
    || lessons[0]?.id;

  return (
    <>
      <SEO title={course.title} description={course.description || "Course details"} canonicalUrl={`/learn/${course.slug}`} />
      <div className="min-h-screen bg-background">
        <div className="border-b bg-background/80 backdrop-blur sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2 flex items-center justify-between">
            <Button asChild variant="ghost" size="sm">
              <Link to="/learn"><ArrowLeft className="h-4 w-4 sm:mr-1" /><span className="hidden sm:inline">Back</span></Link>
            </Button>
            <h1 className="font-semibold text-sm sm:text-base flex-1 text-center px-2 line-clamp-1">{course.title}</h1>
            <div className="w-10" />
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-6 space-y-6">
          <div className="aspect-video bg-muted rounded-lg overflow-hidden">
            {course.thumbnail_url ? (
              <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                <BookOpen className="h-16 w-16 opacity-30" />
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-bold">{course.title}</h1>
            {course.description && <p className="text-muted-foreground">{course.description}</p>}
            <div className="flex flex-wrap gap-3 items-center">
              <Badge className="capitalize">{course.difficulty}</Badge>
              {course.duration_minutes > 0 && (
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" /> {course.duration_minutes} min
                </span>
              )}
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <BookOpen className="h-4 w-4" /> {totalLessons} lessons · {modules.length} modules
              </span>
            </div>

            {totalLessons > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Your progress</span>
                  <span className="font-medium">{pct}%</span>
                </div>
                <Progress value={pct} />
                {resumeLessonId && (
                  <Button asChild className="mt-2">
                    <Link to={`/learn/${course.slug}/lesson/${resumeLessonId}`}>
                      <PlayCircle className="h-4 w-4 mr-2" />
                      {pct === 0 ? "Start learning" : pct === 100 ? "Review course" : "Resume"}
                    </Link>
                  </Button>
                )}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Curriculum</h2>
            {modules.length === 0 && (
              <Card><CardContent className="py-8 text-center text-muted-foreground text-sm">No modules yet.</CardContent></Card>
            )}
            {modules.map((m) => {
              const modLessons = lessons.filter((l) => l.module_id === m.id);
              return (
                <Card key={m.id}>
                  <CardHeader>
                    <CardTitle className="text-base">{m.title}</CardTitle>
                    {m.description && <p className="text-sm text-muted-foreground">{m.description}</p>}
                  </CardHeader>
                  <CardContent className="p-0">
                    {modLessons.length === 0 && (
                      <div className="px-4 py-6 text-center text-sm text-muted-foreground">No lessons in this module.</div>
                    )}
                    {modLessons.map((l, i) => {
                      const done = progress.completedLessons.includes(l.id);
                      return (
                        <Link key={l.id} to={`/learn/${course.slug}/lesson/${l.id}`}
                          className="flex items-center gap-3 px-4 py-3 border-t hover:bg-muted/50 transition-colors">
                          {done ? (
                            <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                          ) : (
                            <PlayCircle className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">
                              {i + 1}. {l.title}
                              {l.embedded_quiz ? <Badge variant="secondary" className="ml-2 text-xs">Quiz</Badge> : null}
                            </div>
                            {l.duration_minutes > 0 && (
                              <div className="text-xs text-muted-foreground">{l.duration_minutes} min</div>
                            )}
                          </div>
                        </Link>
                      );
                    })}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
