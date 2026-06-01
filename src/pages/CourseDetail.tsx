import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { SEO } from "@/components/SEO";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, BookOpen, PlayCircle } from "lucide-react";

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

export default function CourseDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  useEffect(() => {
    const fetchCourseAndLessons = async () => {
      if (!slug) return;

      try {
        // Fetch course
        const { data: courseData } = await supabase
          .from("courses")
          .select("*")
          .eq("slug", slug)
          .eq("status", "published")
          .single();

        if (courseData) {
          setCourse(courseData as Course);

          // Fetch lessons for this course
          const { data: lessonsData } = await supabase
            .from("lessons")
            .select("*")
            .eq("course_id", courseData.id)
            .order("order", { ascending: true });

          setLessons((lessonsData as Lesson[]) || []);
          if (lessonsData && lessonsData.length > 0) {
            setSelectedLesson(lessonsData[0]);
          }
        }
      } catch (error) {
        console.error("Error fetching course:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourseAndLessons();
  }, [slug]);

  if (loading) {
    return (
      <>
        <SEO title="Loading..." description="Loading course" canonicalUrl={`/learn/${slug}`} />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center text-muted-foreground">Loading course...</div>
        </div>
      </>
    );
  }

  if (!course) {
    return (
      <>
        <SEO title="Course Not Found" description="Course not found" canonicalUrl="/learn" />
        <div className="min-h-screen bg-background">
          <div className="max-w-3xl mx-auto px-4 py-6">
            <Button asChild variant="ghost" size="sm" className="mb-4">
              <Link to="/learn">
                <ArrowLeft className="h-4 w-4 mr-1" /> Back to Learn
              </Link>
            </Button>
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                Course not found. Please check the URL or browse available courses.
              </CardContent>
            </Card>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title={course.title}
        description={course.description || "Course details"}
        canonicalUrl={`/learn/${course.slug}`}
      />
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="border-b bg-background/80 backdrop-blur sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2 flex items-center justify-between">
            <Button asChild variant="ghost" size="sm">
              <Link to="/learn">
                <ArrowLeft className="h-4 w-4 sm:mr-1" />
                <span className="hidden sm:inline">Back</span>
              </Link>
            </Button>
            <h1 className="font-semibold text-sm sm:text-base flex-1 text-center px-2 line-clamp-1">
              {course.title}
            </h1>
            <div className="w-10" />
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-8">
          {/* Course Info */}
          <div className="mb-8">
            <div className="aspect-video bg-muted rounded-lg overflow-hidden mb-4">
              {course.thumbnail_url ? (
                <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  <BookOpen className="h-16 w-16 opacity-30" />
                </div>
              )}
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-bold">{course.title}</h1>
              <p className="text-lg text-muted-foreground">{course.description}</p>

              <div className="flex flex-wrap gap-3 items-center">
                <Badge className="capitalize">{course.difficulty}</Badge>
                {course.duration_minutes > 0 && (
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    {course.duration_minutes} minutes
                  </div>
                )}
                {lessons.length > 0 && (
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <BookOpen className="h-4 w-4" />
                    {lessons.length} lessons
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Lessons Sidebar */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Lessons</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 p-0">
                  {lessons.length === 0 ? (
                    <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                      No lessons available yet.
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {lessons.map((lesson, index) => (
                        <button
                          key={lesson.id}
                          onClick={() => setSelectedLesson(lesson)}
                          className={`w-full text-left px-4 py-3 rounded-none transition-colors border-l-2 ${
                            selectedLesson?.id === lesson.id
                              ? "bg-primary/10 border-l-primary text-primary font-semibold"
                              : "border-l-transparent hover:bg-muted text-sm"
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            <PlayCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm">
                                Lesson {index + 1}
                              </div>
                              <div className="line-clamp-2 text-xs text-muted-foreground">
                                {lesson.title}
                              </div>
                              {lesson.duration_minutes > 0 && (
                                <div className="text-xs text-muted-foreground mt-1">
                                  {lesson.duration_minutes} min
                                </div>
                              )}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Lesson Content */}
            <div className="lg:col-span-2">
              {selectedLesson ? (
                <Card>
                  <CardHeader>
                    <CardTitle>{selectedLesson.title}</CardTitle>
                    {selectedLesson.duration_minutes > 0 && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                        <Clock className="h-4 w-4" />
                        {selectedLesson.duration_minutes} minutes
                      </div>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Video Player */}
                    {selectedLesson.video_url && (
                      <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                        {selectedLesson.video_url.includes("youtube.com") || selectedLesson.video_url.includes("youtu.be") ? (
                          <iframe
                            width="100%"
                            height="100%"
                            src={selectedLesson.video_url}
                            title={selectedLesson.title}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full"
                          ></iframe>
                        ) : (
                          <video
                            width="100%"
                            height="100%"
                            controls
                            className="w-full h-full"
                          >
                            <source src={selectedLesson.video_url} type="video/mp4" />
                            Your browser does not support the video tag.
                          </video>
                        )}
                      </div>
                    )}

                    {/* Lesson Description */}
                    {selectedLesson.description && (
                      <div>
                        <h3 className="font-semibold mb-2">Overview</h3>
                        <p className="text-muted-foreground">{selectedLesson.description}</p>
                      </div>
                    )}

                    {/* Lesson Content */}
                    {selectedLesson.content && (
                      <div>
                        <h3 className="font-semibold mb-2">Content</h3>
                        <div className="prose dark:prose-invert max-w-none">
                          <div dangerouslySetInnerHTML={{ __html: selectedLesson.content }} />
                        </div>
                      </div>
                    )}

                    {/* Navigation */}
                    <div className="flex gap-2 pt-4 border-t">
                      <Button
                        variant="outline"
                        onClick={() => {
                          const currentIndex = lessons.findIndex(l => l.id === selectedLesson.id);
                          if (currentIndex > 0) {
                            setSelectedLesson(lessons[currentIndex - 1]);
                          }
                        }}
                        disabled={lessons[0].id === selectedLesson.id}
                      >
                        Previous Lesson
                      </Button>
                      <Button
                        onClick={() => {
                          const currentIndex = lessons.findIndex(l => l.id === selectedLesson.id);
                          if (currentIndex < lessons.length - 1) {
                            setSelectedLesson(lessons[currentIndex + 1]);
                          }
                        }}
                        disabled={lessons[lessons.length - 1].id === selectedLesson.id}
                      >
                        Next Lesson
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">
                    <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    No lesson selected. Choose a lesson from the list to begin.
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
