import { Clock, BookOpen } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export interface Lesson {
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

interface LessonPlayerProps {
  lesson: Lesson | null;
  lessons: Lesson[];
  onPreviousLesson?: () => void;
  onNextLesson?: () => void;
}

export function LessonPlayer({
  lesson,
  lessons,
  onPreviousLesson,
  onNextLesson,
}: LessonPlayerProps) {
  if (!lesson) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-30" />
          No lesson selected. Choose a lesson from the list to begin.
        </CardContent>
      </Card>
    );
  }

  const currentIndex = lessons.findIndex(l => l.id === lesson.id);
  const isFirstLesson = currentIndex === 0;
  const isLastLesson = currentIndex === lessons.length - 1;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{lesson.title}</CardTitle>
        {lesson.duration_minutes > 0 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
            <Clock className="h-4 w-4" />
            {lesson.duration_minutes} minutes
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Video Player */}
        {lesson.video_url && (
          <div className="aspect-video bg-muted rounded-lg overflow-hidden">
            {lesson.video_url.includes("youtube.com") || lesson.video_url.includes("youtu.be") ? (
              <iframe
                width="100%"
                height="100%"
                src={lesson.video_url}
                title={lesson.title}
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
                <source src={lesson.video_url} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            )}
          </div>
        )}

        {/* Lesson Description */}
        {lesson.description && (
          <div>
            <h3 className="font-semibold mb-2">Overview</h3>
            <p className="text-muted-foreground">{lesson.description}</p>
          </div>
        )}

        {/* Lesson Content */}
        {lesson.content && (
          <div>
            <h3 className="font-semibold mb-2">Content</h3>
            <div className="prose dark:prose-invert max-w-none">
              <div dangerouslySetInnerHTML={{ __html: lesson.content }} />
            </div>
          </div>
        )}

        {/* Navigation */}
        {(onPreviousLesson || onNextLesson) && (
          <div className="flex gap-2 pt-4 border-t">
            <Button
              variant="outline"
              onClick={onPreviousLesson}
              disabled={isFirstLesson}
            >
              Previous Lesson
            </Button>
            <Button
              onClick={onNextLesson}
              disabled={isLastLesson}
            >
              Next Lesson
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
