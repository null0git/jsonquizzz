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
import { ArrowLeft, Loader2, Save, Upload } from "lucide-react";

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

async function uploadFile(file: File, kind: "thumbnail" | "banner" | "media", courseId: string): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
  const path = `${courseId}/${kind}-${Date.now()}.${ext}`;
  const { signed, publicUrl } = await adminCall<{ signed: { signedUrl: string; token: string }; publicUrl: string }>(
    "create_upload_url",
    { path }
  );
  // Upload via signed URL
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<"thumb" | "banner" | null>(null);
  const [tagsInput, setTagsInput] = useState("");
  const [catsInput, setCatsInput] = useState("");

  useEffect(() => {
    adminCall<{ courses: Course[] }>("list_courses")
      .then((d) => {
        const found = d.courses.find((c) => c.id === id);
        if (!found) {
          toast.error("Course not found");
          navigate("/forrealbro/courses", { replace: true });
          return;
        }
        setCourse(found);
        setTagsInput((found.tags || []).join(", "));
        setCatsInput((found.categories || []).join(", "));
      })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, [id, navigate]);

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

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Modules &amp; lessons</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Module &amp; lesson management ships in the next update. Set this course to <em>Draft</em> until lessons are added.
        </CardContent>
      </Card>
    </div>
  );
}
