import { Clock, PlayCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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

interface LessonListProps {
  lessons: Lesson[];
  selectedLessonId?: string;
  onSelectLesson: (lesson: Lesson) => void;
}

export function LessonList({ lessons, selectedLessonId, onSelectLesson }: LessonListProps) {
  if (lessons.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Lessons</CardTitle>
        </CardHeader>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          No lessons available yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Lessons ({lessons.length})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 p-0">
        <div className="space-y-1">
          {lessons.map((lesson, index) => (
            <button
              key={lesson.id}
              onClick={() => onSelectLesson(lesson)}
              className={`w-full text-left px-4 py-3 rounded-none transition-colors border-l-2 ${
                selectedLessonId === lesson.id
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
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <Clock className="h-3 w-3" />
                      {lesson.duration_minutes} min
                    </div>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
