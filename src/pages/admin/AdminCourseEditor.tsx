import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { adminCall } from "@/lib/admin-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Save, Upload, Plus, Trash2, ChevronDown, ChevronUp, Link as LinkIcon } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Course {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  banner_url: string | null;
  difficulty: string;
  duration_minutes: number;
  tags: string[];
  categories: string[];
  author_name: string | null;
  status: "draft" | "published" | "hidden";
  is_featured: boolean;
  enforce_prerequisites: boolean;
}

interface Module {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  sort_order: number;
}

interface Lesson {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
  content: string;
  content_type: string;
  sort_order: number;
  duration_minutes: number;
  video_url: string | null;
  embedded_quiz: any;
}

async function uploadFile(file: File, kind: string, courseId: string): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
  const path = `${courseId}/${kind}-${Date.now()}.${ext}`;
  const { signed, publicUrl } = await adminCall<{ signed: { signedUrl: string }; publicUrl: string }>(
    "create_upload_url", { path }
  );
  const res = await fetch(signed.signedUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type || "application/octet-stream" },
    body: file,
  });
  if (!res.ok) throw new Error("Upload failed");
  return publicUrl;
}

export default function AdminCourseEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [lessonsByModule, setLessonsByModule] = useState<Record<string, Lesson[]>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<"thumb" | "banner" | null>(null);
  const [tagsInput, setTagsInput] = useState("");
  const [catsInput, setCatsInput] = useState("");
  const [openModules, setOpenModules] = useState<Set<string>>(new Set());
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  async function load() {
    if (!id) return;
    try {
      const data = await adminCall<{ courses: Course[] }>("list_courses");
      const found = data.courses.find((c) => c.id === id);
      if (!found) { toast.error("Course not found"); navigate("/forrealbro/courses", { replace: true }); return; }
      setCourse(found);
      setTagsInput((found.tags || []).join(", "));
      setCatsInput((found.categories || []).join(", "));

      const { modules } = await adminCall<{ modules: Module[] }>("list_modules", { course_id: id });
      setModules(modules);
      // Preload lessons for each
      const lp: Record<string, Lesson[]> = {};
      await Promise.all(modules.map(async (m) => {
        const r = await adminCall<{ lessons: Lesson[] }>("list_lessons", { module_id: m.id });
        lp[m.id] = r.lessons;
      }));
      setLessonsByModule(lp);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading || !course) {
    return <div className="flex items-center justify-center py-20 text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading…
    </div>;
  }

  const patch = (p: Partial<Course>) => setCourse({ ...course, ...p });

  const save = async () => {
    setSaving(true);
    try {
      const tags = tagsInput.split(",").map((t) => t.trim()).filter(Boolean);
      const categories = catsInput.split(",").map((t) => t.trim()).filter(Boolean);
      const { course: updated } = await adminCall<{ course: Course }>("update_course", {
        id: course.id, title: course.title, slug: course.slug,
        description: course.description, thumbnail_url: course.thumbnail_url,
        banner_url: course.banner_url, difficulty: course.difficulty,
        duration_minutes: course.duration_minutes, tags, categories,
        author_name: course.author_name, status: course.status,
        is_featured: course.is_featured, enforce_prerequisites: course.enforce_prerequisites,
      });
      setCourse(updated as Course);
      toast.success("Saved");
    } catch (e: any) { toast.error(e.message); } finally { setSaving(false); }
  };

  const handleUpload = async (file: File | null, kind: "thumb" | "banner") => {
    if (!file) return;
    setUploading(kind);
    try {
      const url = await uploadFile(file, kind === "thumb" ? "thumbnail" : "banner", course.id);
      patch(kind === "thumb" ? { thumbnail_url: url } : { banner_url: url });
      toast.success("Uploaded");
    } catch (e: any) { toast.error(e.message); } finally { setUploading(null); }
  };

  // Modules
  const addModule = async () => {
    try {
      const { module } = await adminCall<{ module: Module }>("create_module", {
        course_id: course.id, title: "New module",
      });
      setModules((m) => [...m, module]);
      setLessonsByModule((s) => ({ ...s, [module.id]: [] }));
      setOpenModules((s) => new Set(s).add(module.id));
    } catch (e: any) { toast.error(e.message); }
  };
  const updateModule = async (m: Module, p: Partial<Module>) => {
    try {
      const { module } = await adminCall<{ module: Module }>("update_module", { id: m.id, ...p });
      setModules((arr) => arr.map((x) => x.id === m.id ? module : x));
    } catch (e: any) { toast.error(e.message); }
  };
  const deleteModule = async (mid: string) => {
    try {
      await adminCall("delete_module", { id: mid });
      setModules((arr) => arr.filter((x) => x.id !== mid));
      setLessonsByModule((s) => { const c = { ...s }; delete c[mid]; return c; });
    } catch (e: any) { toast.error(e.message); }
  };

  // Lessons
  const addLesson = async (moduleId: string) => {
    try {
      const { lesson } = await adminCall<{ lesson: Lesson }>("create_lesson", {
        module_id: moduleId, title: "New lesson",
      });
      setLessonsByModule((s) => ({ ...s, [moduleId]: [...(s[moduleId] || []), lesson] }));
      setEditingLesson(lesson);
    } catch (e: any) { toast.error(e.message); }
  };
  const saveLesson = async (l: Lesson) => {
    try {
      const { lesson } = await adminCall<{ lesson: Lesson }>("update_lesson", {
        id: l.id, title: l.title, description: l.description, content: l.content,
        content_type: l.content_type, duration_minutes: l.duration_minutes,
        video_url: l.video_url, embedded_quiz: l.embedded_quiz, sort_order: l.sort_order,
      });
      setLessonsByModule((s) => ({
        ...s,
        [l.module_id]: (s[l.module_id] || []).map((x) => x.id === l.id ? lesson : x),
      }));
      setEditingLesson(null);
      toast.success("Lesson saved");
    } catch (e: any) { toast.error(e.message); }
  };
  const deleteLesson = async (l: Lesson) => {
    try {
      await adminCall("delete_lesson", { id: l.id });
      setLessonsByModule((s) => ({
        ...s, [l.module_id]: (s[l.module_id] || []).filter((x) => x.id !== l.id),
      }));
    } catch (e: any) { toast.error(e.message); }
  };

  const toggleMod = (mid: string) => {
    setOpenModules((s) => {
      const n = new Set(s);
      n.has(mid) ? n.delete(mid) : n.add(mid);
      return n;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link to="/forrealbro/courses"><ArrowLeft className="h-4 w-4 mr-1" /> Back</Link>
          </Button>
          <h1 className="text-xl sm:text-2xl font-semibold truncate">Edit course</h1>
        </div>
        <Button onClick={save} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
          Save
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="md:col-span-2">
          <CardHeader><CardTitle className="text-base">Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input value={course.title} onChange={(e) => patch({ title: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Slug</Label>
              <Input value={course.slug} onChange={(e) => patch({ slug: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea rows={5} value={course.description || ""} onChange={(e) => patch({ description: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Author</Label>
              <Input value={course.author_name || ""} onChange={(e) => patch({ author_name: e.target.value })} />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Difficulty</Label>
                <Select value={course.difficulty} onValueChange={(v) => patch({ difficulty: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Duration (minutes)</Label>
                <Input type="number" min={0} value={course.duration_minutes}
                  onChange={(e) => patch({ duration_minutes: parseInt(e.target.value || "0", 10) })} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Tags (comma separated)</Label>
              <Input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Categories (comma separated)</Label>
              <Input value={catsInput} onChange={(e) => setCatsInput(e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Status</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Select value={course.status} onValueChange={(v) => patch({ status: v as Course["status"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="hidden">Hidden</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center justify-between">
                <Label>Featured</Label>
                <Switch checked={course.is_featured} onCheckedChange={(v) => patch({ is_featured: v })} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Thumbnail</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {course.thumbnail_url && (
                <img src={course.thumbnail_url} alt="" className="w-full aspect-video object-cover rounded-md border" />
              )}
              <div className="space-y-1.5">
                <Label className="text-xs flex items-center gap-1"><LinkIcon className="h-3 w-3" /> Image URL</Label>
                <Input
                  placeholder="https://…"
                  value={course.thumbnail_url || ""}
                  onChange={(e) => patch({ thumbnail_url: e.target.value || null })}
                />
              </div>
              <div className="text-center text-xs text-muted-foreground">or</div>
              <label className="flex">
                <input type="file" accept="image/*" className="hidden"
                  onChange={(e) => handleUpload(e.target.files?.[0] ?? null, "thumb")} />
                <Button asChild variant="outline" size="sm" className="w-full" disabled={uploading === "thumb"}>
                  <span>
                    {uploading === "thumb" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
                    Upload file
                  </span>
                </Button>
              </label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Banner</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {course.banner_url && (
                <img src={course.banner_url} alt="" className="w-full aspect-[3/1] object-cover rounded-md border" />
              )}
              <div className="space-y-1.5">
                <Label className="text-xs flex items-center gap-1"><LinkIcon className="h-3 w-3" /> Image URL</Label>
                <Input
                  placeholder="https://…"
                  value={course.banner_url || ""}
                  onChange={(e) => patch({ banner_url: e.target.value || null })}
                />
              </div>
              <div className="text-center text-xs text-muted-foreground">or</div>
              <label className="flex">
                <input type="file" accept="image/*" className="hidden"
                  onChange={(e) => handleUpload(e.target.files?.[0] ?? null, "banner")} />
                <Button asChild variant="outline" size="sm" className="w-full" disabled={uploading === "banner"}>
                  <span>
                    {uploading === "banner" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
                    Upload file
                  </span>
                </Button>
              </label>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modules & Lessons */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Modules ({modules.length})</CardTitle>
            <Button size="sm" onClick={addModule}><Plus className="h-4 w-4 mr-1" /> Add module</Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {modules.length === 0 && (
            <div className="text-center text-sm text-muted-foreground py-8">
              No modules yet. Add a module to start organizing lessons.
            </div>
          )}
          {modules.map((m) => {
            const lessons = lessonsByModule[m.id] || [];
            const isOpen = openModules.has(m.id);
            return (
              <Card key={m.id} className="border">
                <div className="flex items-center justify-between gap-2 p-3">
                  <button onClick={() => toggleMod(m.id)} className="flex-1 text-left flex items-center gap-2">
                    {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    <div className="min-w-0">
                      <div className="font-medium text-sm truncate">{m.title}</div>
                      <div className="text-xs text-muted-foreground">{lessons.length} lessons</div>
                    </div>
                  </button>
                  <AlertDialog>
                    <Button asChild variant="ghost" size="icon">
                      <span>
                        <AlertDialogTrigger asChild>
                          <Trash2 className="h-4 w-4 text-destructive cursor-pointer" />
                        </AlertDialogTrigger>
                      </span>
                    </Button>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete module?</AlertDialogTitle>
                        <AlertDialogDescription>This deletes the module and all its lessons.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteModule(m.id)}>Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>

                {isOpen && (
                  <div className="border-t p-3 space-y-3 bg-muted/20">
                    <div className="grid sm:grid-cols-2 gap-2">
                      <Input value={m.title} onChange={(e) => setModules((arr) =>
                        arr.map((x) => x.id === m.id ? { ...x, title: e.target.value } : x))}
                        onBlur={(e) => updateModule(m, { title: e.target.value })}
                        placeholder="Module title" />
                      <Input type="number" min={0} value={m.sort_order}
                        onChange={(e) => setModules((arr) => arr.map((x) =>
                          x.id === m.id ? { ...x, sort_order: parseInt(e.target.value || "0", 10) } : x))}
                        onBlur={(e) => updateModule(m, { sort_order: parseInt(e.target.value || "0", 10) })}
                        placeholder="Sort order" />
                    </div>
                    <Textarea rows={2} value={m.description || ""}
                      onChange={(e) => setModules((arr) => arr.map((x) =>
                        x.id === m.id ? { ...x, description: e.target.value } : x))}
                      onBlur={(e) => updateModule(m, { description: e.target.value })}
                      placeholder="Module description (optional)" />

                    {/* Lessons */}
                    <div className="space-y-1.5 pl-2 border-l-2 border-border">
                      {lessons.map((l) => (
                        <div key={l.id} className="flex items-center justify-between gap-2 p-2 rounded bg-background border">
                          <div className="flex-1 min-w-0">
                            <div className="text-sm truncate">{l.title}</div>
                            <div className="text-xs text-muted-foreground">
                              {l.duration_minutes} min · {l.content_type}
                              {l.embedded_quiz ? " · quiz" : ""}
                            </div>
                          </div>
                          <Button size="sm" variant="outline" onClick={() => setEditingLesson(l)}>Edit</Button>
                          <Button size="icon" variant="ghost" onClick={() => deleteLesson(l)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                      <Button size="sm" variant="ghost" onClick={() => addLesson(m.id)}>
                        <Plus className="h-4 w-4 mr-1" /> Add lesson
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </CardContent>
      </Card>

      {/* Lesson edit dialog */}
      <AlertDialog open={!!editingLesson} onOpenChange={(o) => !o && setEditingLesson(null)}>
        <AlertDialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {editingLesson && (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>Edit lesson</AlertDialogTitle>
              </AlertDialogHeader>
              <div className="space-y-3">
                <div>
                  <Label>Title</Label>
                  <Input value={editingLesson.title}
                    onChange={(e) => setEditingLesson({ ...editingLesson, title: e.target.value })} />
                </div>
                <div>
                  <Label>Short description</Label>
                  <Input value={editingLesson.description || ""}
                    onChange={(e) => setEditingLesson({ ...editingLesson, description: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Content type</Label>
                    <Select value={editingLesson.content_type}
                      onValueChange={(v) => setEditingLesson({ ...editingLesson, content_type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="markdown">Markdown</SelectItem>
                        <SelectItem value="html">HTML (sanitized)</SelectItem>
                        <SelectItem value="html_full">Full HTML/CSS/JS (sandboxed iframe)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Duration (min)</Label>
                    <Input type="number" min={0} value={editingLesson.duration_minutes}
                      onChange={(e) => setEditingLesson({ ...editingLesson, duration_minutes: parseInt(e.target.value || "0", 10) })} />
                  </div>
                </div>
                <div>
                  <Label>Video URL (optional)</Label>
                  <Input placeholder="YouTube or MP4 URL" value={editingLesson.video_url || ""}
                    onChange={(e) => setEditingLesson({ ...editingLesson, video_url: e.target.value || null })} />
                </div>
                <div>
                  <Label>Content ({editingLesson.content_type})</Label>
                  <Textarea rows={12} className="font-mono text-xs"
                    placeholder={
                      editingLesson.content_type === "markdown"
                        ? `# Heading\n\nText, code, $math$, images.\n\n[[question type="mcq" q="2+2?" options="3|4|5" answer="4" explain="basic"]]\n[[file title="Worksheet PDF" url="https://example.com/worksheet.pdf" as="button"]]`
                        : editingLesson.content_type === "html_full"
                          ? `<!doctype html>\n<html><head><style>body{font-family:sans-serif}</style></head>\n<body><h1>Hello</h1><script>console.log("works")</script></body></html>`
                          : `<p>HTML…</p>\n[[question type="truefalse" q="Sky is blue" answer="true"]]\n[[file title="Notes" url="https://…" as="card" desc="PDF, 2 pages"]]`
                    }
                    value={editingLesson.content}
                    onChange={(e) => setEditingLesson({ ...editingLesson, content: e.target.value })} />
                  <p className="text-xs text-muted-foreground mt-1">
                    Shortcodes (in markdown / html mode):<br />
                    <code>{`[[question type="mcq|truefalse|short" q="…" options="A|B|C" answer="A" explain="…"]]`}</code><br />
                    <code>{`[[file title="…" url="https://…" as="button|link|card" desc="…"]]`}</code>
                  </p>
                </div>
                <div>
                  <Label>Embedded final quiz JSON (optional)</Label>
                  <Textarea rows={6} className="font-mono text-xs"
                    placeholder='{ "quizId": "...", "title": "...", "sections": [...] }'
                    value={editingLesson.embedded_quiz ? JSON.stringify(editingLesson.embedded_quiz, null, 2) : ""}
                    onChange={(e) => {
                      const v = e.target.value.trim();
                      if (!v) { setEditingLesson({ ...editingLesson, embedded_quiz: null }); return; }
                      try {
                        setEditingLesson({ ...editingLesson, embedded_quiz: JSON.parse(v) });
                      } catch {
                        setEditingLesson({ ...editingLesson, embedded_quiz: v as any });
                      }
                    }} />
                  <p className="text-xs text-muted-foreground mt-1">
                    Paste a JsonQuizzz quiz object to embed an interactive quiz at the end of the lesson.
                  </p>
                </div>
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => editingLesson && saveLesson(editingLesson)}>Save lesson</AlertDialogAction>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
