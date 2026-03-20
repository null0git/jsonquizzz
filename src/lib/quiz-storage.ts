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

  const { error } = await supabase.from('shared_quizzes').insert([{
    share_id: shareId,
    quiz_data: JSON.parse(JSON.stringify(quiz)),
    quiz_title: quizTitle,
    expires_at: expiresAt.toISOString(),
  }]);

  if (error) {
    console.error('Error saving quiz:', error);
    throw new Error('Failed to save quiz for sharing');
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

  // Update access time and extend expiration
  const newExpiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
  await supabase
    .from('shared_quizzes')
    .update({
      last_accessed_at: new Date().toISOString(),
      expires_at: newExpiresAt.toISOString(),
      access_count: (data.access_count || 0) + 1,
    })
    .eq('share_id', shareId);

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

// Submit a leaderboard entry
export async function submitLeaderboardEntry(entry: {
  shareId: string;
  studentName: string;
  scorePercent: number;
  earnedPoints: number;
  totalPoints: number;
  correctCount: number;
  totalQuestions: number;
  timeSpentMs?: number;
}): Promise<boolean> {
  // Client-side validation
  const name = entry.studentName.trim().slice(0, 100);
  if (!name) return false;
  const scorePercent = Math.max(0, Math.min(100, Math.round(entry.scorePercent)));
  const totalPoints = Math.max(0, entry.totalPoints);
  const earnedPoints = Math.max(0, Math.min(totalPoints, entry.earnedPoints));
  const totalQuestions = Math.max(0, entry.totalQuestions);
  const correctCount = Math.max(0, Math.min(totalQuestions, entry.correctCount));

  const { error } = await supabase.from('leaderboard_entries').insert({
    share_id: entry.shareId,
    student_name: name,
    score_percent: scorePercent,
    earned_points: earnedPoints,
    total_points: totalPoints,
    correct_count: correctCount,
    total_questions: totalQuestions,
    time_spent_ms: entry.timeSpentMs || null,
  });

  if (error) {
    console.error('Error submitting leaderboard entry:', error);
    return false;
  }
  return true;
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
