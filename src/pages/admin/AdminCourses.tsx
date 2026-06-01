import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminCall } from "@/lib/admin-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Eye, EyeOff, CheckCircle2, FileEdit, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Course {
  id: string;
  slug: string;
  title: string;
  status: "draft" | "published" | "hidden";
  difficulty: string;
  is_featured: boolean;
  thumbnail_url: string | null;
  updated_at: string;
}

const statusBadge = (s: string) => {
  if (s === "published") return <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30">Published</Badge>;
  if (s === "hidden") return <Badge variant="outline">Hidden</Badge>;
  return <Badge variant="secondary">Draft</Badge>;
};

export default function AdminCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const d = await adminCall<{ courses: Course[] }>("list_courses");
      setCourses(d.courses || []);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const createCourse = async () => {
    setCreating(true);
    try {
      const { course } = await adminCall<{ course: Course }>("create_course", {
        title: "Untitled course",
      });
      toast.success("Course created");
      setCourses((c) => [course, ...c]);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setCreating(false);
    }
  };

  const setStatus = async (id: string, status: Course["status"]) => {
    const prev = courses;
    setCourses((cs) => cs.map((c) => (c.id === id ? { ...c, status } : c)));
    try {
      await adminCall("update_course", { id, status });
    } catch (e: any) {
      setCourses(prev);
      toast.error(e.message);
    }
  };

  const deleteCourse = async (id: string) => {
    try {
      await adminCall("delete_course", { id });
      setCourses((c) => c.filter((x) => x.id !== id));
      toast.success("Course deleted");
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Courses</h1>
          <p className="text-sm text-muted-foreground">Create, edit, and manage your courses.</p>
        </div>
        <Button onClick={createCourse} disabled={creating}>
          {creating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
          New course
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading…
        </div>
      ) : courses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No courses yet. Click <span className="font-medium text-foreground">New course</span> to start.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {courses.map((c) => (
            <Card key={c.id}>
              <CardContent className="p-3 sm:p-4 flex items-center gap-3 sm:gap-4">
                <div className="h-14 w-20 sm:h-16 sm:w-24 rounded-md bg-muted overflow-hidden flex-shrink-0">
                  {c.thumbnail_url ? (
                    <img src={c.thumbnail_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-muted-foreground text-xs">
                      No image
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-medium truncate">{c.title}</h3>
                    {statusBadge(c.status)}
                    {c.is_featured && <Badge variant="outline" className="border-amber-500/40 text-amber-600">Featured</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">/{c.slug} · {c.difficulty}</p>
                </div>
                <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                  {c.status !== "published" ? (
                    <Button size="sm" variant="ghost" onClick={() => setStatus(c.id, "published")} title="Publish">
                      <CheckCircle2 className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => setStatus(c.id, "draft")} title="Unpublish">
                      <FileEdit className="h-4 w-4" />
                    </Button>
                  )}
                  {c.status === "hidden" ? (
                    <Button size="sm" variant="ghost" onClick={() => setStatus(c.id, "draft")} title="Unhide">
                      <Eye className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => setStatus(c.id, "hidden")} title="Hide">
                      <EyeOff className="h-4 w-4" />
                    </Button>
                  )}
                  <Button asChild size="sm" variant="outline">
                    <Link to={`/forrealbro/courses/${c.id}`}>
                      <Pencil className="h-4 w-4 sm:mr-1" />
                      <span className="hidden sm:inline">Edit</span>
                    </Link>
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="ghost" className="text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete course?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This permanently deletes “{c.title}”, all its modules and lessons.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteCourse(c.id)}>Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
