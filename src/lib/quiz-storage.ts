// Quiz Storage System using Supabase database
// Quizzes are stored in the database and accessible across devices
// Links expire after 48 hours of inactivity

import { supabase } from '@/integrations/supabase/client';

export interface StoredQuizMetadata {
  shareId: string;
  quizTitle: string;
  createdAt: string;
  lastAccessedAt: string;
  accessCount: number;
  expiresAt: string;
}

// Generate a secure 16-character alphanumeric ID
export function generateSecureShareId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, byte => chars[byte % chars.length]).join('');
}

// Save a quiz for sharing
export async function saveQuizForSharing(quiz: unknown): Promise<{ shareId: string; expiresAt: Date }> {
  const shareId = generateSecureShareId();
  const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
  const quizTitle = (quiz as { title?: string })?.title || 'Untitled Quiz';

  const { data, error } = await supabase.functions.invoke('create-shared-quiz', {
    body: {
      shareId,
      quizData: JSON.parse(JSON.stringify(quiz)),
      quizTitle,
      expiresAt: expiresAt.toISOString(),
    },
  });

  if (error) {
    console.error('Error saving quiz:', error);
    throw new Error('Failed to save quiz for sharing');
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  return { shareId, expiresAt };
}

// Load a shared quiz by shareId
export async function loadSharedQuiz(shareId: string): Promise<{
  quiz: unknown;
  metadata: StoredQuizMetadata;
} | null> {
  const { data, error } = await supabase
    .from('shared_quizzes')
    .select('*')
    .eq('share_id', shareId)
    .single();

  if (error || !data) return null;

  // Check if expired
  if (new Date(data.expires_at) < new Date()) {
    return null;
  }

  // Update access time via secure RPC function
  await supabase.rpc('update_quiz_access', { p_share_id: shareId } as any);
  const newExpiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);

  return {
    quiz: data.quiz_data,
    metadata: {
      shareId: data.share_id,
      quizTitle: data.quiz_title || '',
      createdAt: data.created_at,
      lastAccessedAt: data.last_accessed_at,
      accessCount: (data.access_count || 0) + 1,
      expiresAt: newExpiresAt.toISOString(),
    },
  };
}

// Submit a leaderboard entry via server-side grading
export async function submitLeaderboardEntry(entry: {
  shareId: string;
  studentName: string;
  answers: Array<{ questionId: string; answer: unknown }>;
  timeSpentMs?: number;
}): Promise<{ success: boolean; scorePercent?: number; earnedPoints?: number; totalPoints?: number; correctCount?: number; totalQuestions?: number }> {
  const name = entry.studentName.trim().slice(0, 100);
  if (!name) return { success: false };

  const { data, error } = await supabase.functions.invoke('submit-score', {
    body: {
      shareId: entry.shareId,
      studentName: name,
      answers: entry.answers,
      timeSpentMs: entry.timeSpentMs || null,
    },
  });

  if (error) {
    console.error('Error submitting leaderboard entry:', error);
    return { success: false };
  }

  return {
    success: true,
    scorePercent: data?.scorePercent,
    earnedPoints: data?.earnedPoints,
    totalPoints: data?.totalPoints,
    correctCount: data?.correctCount,
    totalQuestions: data?.totalQuestions,
  };
}

// Get leaderboard for a quiz
export async function getLeaderboard(shareId: string): Promise<Array<{
  id: string;
  studentName: string;
  scorePercent: number;
  earnedPoints: number;
  totalPoints: number;
  correctCount: number;
  totalQuestions: number;
  timeSpentMs: number | null;
  completedAt: string;
}>> {
  const { data, error } = await supabase
    .from('leaderboard_entries')
    .select('*')
    .eq('share_id', shareId)
    .order('score_percent', { ascending: false })
    .order('time_spent_ms', { ascending: true })
    .limit(50);

  if (error || !data) return [];

  return data.map(entry => ({
    id: entry.id,
    studentName: entry.student_name,
    scorePercent: entry.score_percent,
    earnedPoints: Number(entry.earned_points),
    totalPoints: Number(entry.total_points),
    correctCount: entry.correct_count,
    totalQuestions: entry.total_questions,
    timeSpentMs: entry.time_spent_ms ? Number(entry.time_spent_ms) : null,
    completedAt: entry.completed_at,
  }));
}

// Format time remaining until expiration
export function getTimeUntilExpiration(expiresAt: number | string): string {
  const expiresAtMs = typeof expiresAt === 'string' ? new Date(expiresAt).getTime() : expiresAt;
  const remaining = expiresAtMs - Date.now();

  if (remaining <= 0) return 'Expired';

  const hours = Math.floor(remaining / (60 * 60 * 1000));
  const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));

  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}
