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
import { ArrowLeft, Loader2, Save, Upload, Plus, Trash2, Edit2, ChevronDown, ChevronUp } from "lucide-react";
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
  prerequisites: any;
  materials: any;
}

interface Lesson {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  content: string | null;
  order: number;
  duration_minutes: number;
  video_url: string | null;
  created_at: string;
}

async function uploadFile(file: File, kind: "thumbnail" | "banner" | "media", courseId: string): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
  const path = `${courseId}/${kind}-${Date.now()}.${ext}`;
  const { signed, publicUrl } = await adminCall<{ signed: { signedUrl: string; token: string }; publicUrl: string }>(
    "create_upload_url",
    { path }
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
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<"thumb" | "banner" | null>(null);
  const [tagsInput, setTagsInput] = useState("");
  const [catsInput, setCatsInput] = useState("");
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [expandedLessonId, setExpandedLessonId] = useState<string | null>(null);
  const [newLessonForm, setNewLessonForm] = useState({ title: "", description: "", order: 1, duration_minutes: 0 });
  const [showNewLessonForm, setShowNewLessonForm] = useState(false);

  useEffect(() => {
    loadCourseAndLessons();
  }, [id]);

  const loadCourseAndLessons = async () => {
    if (!id) return;
    try {
      const data = await adminCall<{ courses: Course[] }>("list_courses");
      const found = data.courses.find((c) => c.id === id);
      if (!found) {
        toast.error("Course not found");
        navigate("/forrealbro/courses", { replace: true });
        return;
      }
      setCourse(found);
      setTagsInput((found.tags || []).join(", "));
      setCatsInput((found.categories || []).join(", "));

      // Load lessons for this course
      const lessonsData = await adminCall<{ lessons: Lesson[] }>("list_lessons", { course_id: id });
      setLessons((lessonsData.lessons || []).sort((a, b) => a.order - b.order));
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !course) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading…
      </div>
    );
  }

  const patch = (p: Partial<Course>) => setCourse({ ...course, ...p });

  const save = async () => {
    setSaving(true);
    try {
      const tags = tagsInput.split(",").map((t) => t.trim()).filter(Boolean);
      const categories = catsInput.split(",").map((t) => t.trim()).filter(Boolean);
      const { course: updated } = await adminCall<{ course: Course }>("update_course", {
        id: course.id,
        title: course.title,
        slug: course.slug,
        description: course.description,
        thumbnail_url: course.thumbnail_url,
        banner_url: course.banner_url,
        difficulty: course.difficulty,
        duration_minutes: course.duration_minutes,
        tags,
        categories,
        author_name: course.author_name,
        status: course.status,
        is_featured: course.is_featured,
        enforce_prerequisites: course.enforce_prerequisites,
      });
      setCourse(updated);
      toast.success("Saved");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (file: File | null, kind: "thumb" | "banner") => {
    if (!file) return;
    setUploading(kind);
    try {
      const url = await uploadFile(file, kind === "thumb" ? "thumbnail" : "banner", course.id);
      patch(kind === "thumb" ? { thumbnail_url: url } : { banner_url: url });
      toast.success("Uploaded");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setUploading(null);
    }
  };

  const createLesson = async () => {
    if (!newLessonForm.title.trim()) {
      toast.error("Lesson title is required");
      return;
    }

    try {
      const { lesson } = await adminCall<{ lesson: Lesson }>("create_lesson", {
        course_id: course.id,
        title: newLessonForm.title,
        description: newLessonForm.description || null,
        order: newLessonForm.order,
        duration_minutes: newLessonForm.duration_minutes,
      });
      setLessons((prev) => [...prev, lesson].sort((a, b) => a.order - b.order));
      setNewLessonForm({ title: "", description: "", order: lessons.length + 1, duration_minutes: 0 });
      setShowNewLessonForm(false);
      toast.success("Lesson created");
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const updateLesson = async (lessonId: string, updates: Partial<Lesson>) => {
    try {
      await adminCall("update_lesson", { id: lessonId, ...updates });
      setLessons((prev) =>
        prev
          .map((l) => (l.id === lessonId ? { ...l, ...updates } : l))
          .sort((a, b) => a.order - b.order)
      );
      setEditingLessonId(null);
      toast.success("Lesson updated");
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const deleteLesson = async (lessonId: string) => {
    try {
      await adminCall("delete_lesson", { id: lessonId });
      setLessons((prev) => prev.filter((l) => l.id !== lessonId));
      toast.success("Lesson deleted");
    } catch (e: any) {
      toast.error(e.message);
    }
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
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={course.title} onChange={(e) => patch({ title: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" value={course.slug} onChange={(e) => patch({ slug: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="desc">Description</Label>
              <Textarea id="desc" rows={5} value={course.description || ""} onChange={(e) => patch({ description: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="author">Author</Label>
              <Input id="author" value={course.author_name || ""} onChange={(e) => patch({ author_name: e.target.value })} />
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
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input id="duration" type="number" min={0} value={course.duration_minutes}
                  onChange={(e) => patch({ duration_minutes: parseInt(e.target.value || "0", 10) })} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tags">Tags (comma separated)</Label>
              <Input id="tags" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cats">Categories (comma separated)</Label>
              <Input id="cats" value={catsInput} onChange={(e) => setCatsInput(e.target.value)} />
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
                <Label htmlFor="feat">Featured</Label>
                <Switch id="feat" checked={course.is_featured} onCheckedChange={(v) => patch({ is_featured: v })} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="enf" className="text-sm">Enforce prerequisites</Label>
                <Switch id="enf" checked={course.enforce_prerequisites} onCheckedChange={(v) => patch({ enforce_prerequisites: v })} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Thumbnail</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {course.thumbnail_url && (
                <img src={course.thumbnail_url} alt="" className="w-full aspect-video object-cover rounded-md border" />
              )}
              <label className="flex">
                <input type="file" accept="image/*" className="hidden"
                  onChange={(e) => handleUpload(e.target.files?.[0] ?? null, "thumb")} />
                <Button asChild variant="outline" size="sm" className="w-full" disabled={uploading === "thumb"}>
                  <span>
                    {uploading === "thumb" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
                    Upload thumbnail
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
              <label className="flex">
                <input type="file" accept="image/*" className="hidden"
                  onChange={(e) => handleUpload(e.target.files?.[0] ?? null, "banner")} />
                <Button asChild variant="outline" size="sm" className="w-full" disabled={uploading === "banner"}>
                  <span>
                    {uploading === "banner" ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
                    Upload banner
                  </span>
                </Button>
              </label>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Lessons Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Lessons ({lessons.length})</CardTitle>
            <Button size="sm" onClick={() => setShowNewLessonForm(!showNewLessonForm)}>
              <Plus className="h-4 w-4 mr-1" /> Add lesson
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {showNewLessonForm && (
            <Card className="border-dashed bg-muted/30 p-4">
              <div className="space-y-3">
                <div>
                  <Label htmlFor="new-title" className="text-sm">Lesson title</Label>
                  <Input
                    id="new-title"
                    placeholder="Enter lesson title"
                    value={newLessonForm.title}
                    onChange={(e) => setNewLessonForm({ ...newLessonForm, title: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="new-desc" className="text-sm">Description (optional)</Label>
                  <Textarea
                    id="new-desc"
                    placeholder="Enter lesson description"
                    rows={3}
                    value={newLessonForm.description}
                    onChange={(e) => setNewLessonForm({ ...newLessonForm, description: e.target.value })}
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="new-order" className="text-sm">Order</Label>
                    <Input
                      id="new-order"
                      type="number"
                      min={1}
                      value={newLessonForm.order}
                      onChange={(e) => setNewLessonForm({ ...newLessonForm, order: parseInt(e.target.value || "1", 10) })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="new-duration" className="text-sm">Duration (minutes)</Label>
                    <Input
                      id="new-duration"
                      type="number"
                      min={0}
                      value={newLessonForm.duration_minutes}
                      onChange={(e) => setNewLessonForm({ ...newLessonForm, duration_minutes: parseInt(e.target.value || "0", 10) })}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={createLesson}>Create lesson</Button>
                  <Button size="sm" variant="outline" onClick={() => setShowNewLessonForm(false)}>Cancel</Button>
                </div>
              </div>
            </Card>
          )}

          {lessons.length === 0 ? (
            <div className="text-center text-sm text-muted-foreground py-8">
              No lessons yet. Add your first lesson to get started.
            </div>
          ) : (
            <div className="space-y-2">
              {lessons.map((lesson) => (
                <Card key={lesson.id} className="overflow-hidden">
                  <div
                    className="p-3 cursor-pointer hover:bg-muted/50 transition-colors flex items-center justify-between"
                    onClick={() => setExpandedLessonId(expandedLessonId === lesson.id ? null : lesson.id)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">{lesson.title}</div>
                      <div className="text-xs text-muted-foreground">Order: {lesson.order} · Duration: {lesson.duration_minutes} min</div>
                    </div>
                    <div className="flex items-center gap-1">
                      {expandedLessonId === lesson.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </div>
                  </div>

                  {expandedLessonId === lesson.id && (
                    <div className="border-t p-3 bg-muted/30 space-y-3">
                      {editingLessonId === lesson.id ? (
                        <LessonEditForm
                          lesson={lesson}
                          onSave={updateLesson}
                          onCancel={() => setEditingLessonId(null)}
                        />
                      ) : (
                        <div className="space-y-2 text-sm">
                          {lesson.description && (
                            <div>
                              <div className="font-medium text-xs text-muted-foreground">Description</div>
                              <div className="text-sm">{lesson.description}</div>
                            </div>
                          )}
                          <div className="flex gap-2 pt-2">
                            <Button size="sm" variant="outline" onClick={() => setEditingLessonId(lesson.id)}>
                              <Edit2 className="h-4 w-4 mr-1" /> Edit
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="sm" variant="ghost" className="text-destructive">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete lesson?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will permanently delete "{lesson.title}" from this course.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => deleteLesson(lesson.id)}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function LessonEditForm({
  lesson,
  onSave,
  onCancel,
}: {
  lesson: Lesson;
  onSave: (id: string, updates: Partial<Lesson>) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    title: lesson.title,
    description: lesson.description || "",
    content: lesson.content || "",
    video_url: lesson.video_url || "",
    duration_minutes: lesson.duration_minutes,
    order: lesson.order,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    setSaving(true);
    try {
      await onSave(lesson.id, {
        title: form.title,
        description: form.description || null,
        content: form.content || null,
        video_url: form.video_url || null,
        duration_minutes: form.duration_minutes,
        order: form.order,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <Label htmlFor="edit-title" className="text-sm">Title</Label>
        <Input
          id="edit-title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
      </div>
      <div>
        <Label htmlFor="edit-desc" className="text-sm">Description</Label>
        <Textarea
          id="edit-desc"
          rows={2}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </div>
      <div>
        <Label htmlFor="edit-video" className="text-sm">Video URL (YouTube or MP4)</Label>
        <Input
          id="edit-video"
          placeholder="https://youtube.com/embed/... or https://example.com/video.mp4"
          value={form.video_url}
          onChange={(e) => setForm({ ...form, video_url: e.target.value })}
        />
      </div>
      <div>
        <Label htmlFor="edit-content" className="text-sm">Content (HTML)</Label>
        <Textarea
          id="edit-content"
          rows={4}
          placeholder="<p>Lesson content here...</p>"
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
        />
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <Label htmlFor="edit-order" className="text-sm">Order</Label>
          <Input
            id="edit-order"
            type="number"
            min={1}
            value={form.order}
            onChange={(e) => setForm({ ...form, order: parseInt(e.target.value || "1", 10) })}
          />
        </div>
        <div>
          <Label htmlFor="edit-duration" className="text-sm">Duration (minutes)</Label>
          <Input
            id="edit-duration"
            type="number"
            min={0}
            value={form.duration_minutes}
            onChange={(e) => setForm({ ...form, duration_minutes: parseInt(e.target.value || "0", 10) })}
          />
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <Button size="sm" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Save className="h-4 w-4 mr-1" />}
          Save
        </Button>
        <Button size="sm" variant="outline" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  );
}
