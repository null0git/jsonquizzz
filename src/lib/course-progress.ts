// Local progress tracking for courses, lessons, and embedded quizzes.
// Stored entirely in localStorage; no auth required.

const KEY = "jq_course_progress_v1";

export interface QuizScore {
  score: number;
  total: number;
  completedAt: number;
}

export interface CourseProgress {
  completedLessons: string[]; // lesson IDs
  lastLessonId?: string;
  quizScores: Record<string, QuizScore>; // by lessonId
  updatedAt: number;
}

type Store = Record<string, CourseProgress>; // courseId -> progress

function read(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Store) : {};
  } catch {
    return {};
  }
}

function write(s: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore quota */
  }
}

export function getCourseProgress(courseId: string): CourseProgress {
  const s = read();
  return (
    s[courseId] || { completedLessons: [], quizScores: {}, updatedAt: Date.now() }
  );
}

export function markLessonComplete(courseId: string, lessonId: string) {
  const s = read();
  const p = s[courseId] || { completedLessons: [], quizScores: {}, updatedAt: Date.now() };
  if (!p.completedLessons.includes(lessonId)) p.completedLessons.push(lessonId);
  p.lastLessonId = lessonId;
  p.updatedAt = Date.now();
  s[courseId] = p;
  write(s);
}

export function setLastLesson(courseId: string, lessonId: string) {
  const s = read();
  const p = s[courseId] || { completedLessons: [], quizScores: {}, updatedAt: Date.now() };
  p.lastLessonId = lessonId;
  p.updatedAt = Date.now();
  s[courseId] = p;
  write(s);
}

export function saveQuizScore(
  courseId: string,
  lessonId: string,
  score: number,
  total: number
) {
  const s = read();
  const p = s[courseId] || { completedLessons: [], quizScores: {}, updatedAt: Date.now() };
  p.quizScores[lessonId] = { score, total, completedAt: Date.now() };
  p.updatedAt = Date.now();
  s[courseId] = p;
  write(s);
}

export function getProgressPercent(courseId: string, totalLessons: number): number {
  if (totalLessons <= 0) return 0;
  const p = getCourseProgress(courseId);
  return Math.min(100, Math.round((p.completedLessons.length / totalLessons) * 100));
}

export function resetCourseProgress(courseId: string) {
  const s = read();
  delete s[courseId];
  write(s);
}
