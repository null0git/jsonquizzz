
-- Table for storing shared quizzes (replaces localStorage)
CREATE TABLE public.shared_quizzes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  share_id TEXT NOT NULL UNIQUE,
  quiz_data JSONB NOT NULL,
  quiz_title TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_accessed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '48 hours'),
  access_count INTEGER NOT NULL DEFAULT 0
);

-- Index for fast lookups by share_id
CREATE INDEX idx_shared_quizzes_share_id ON public.shared_quizzes (share_id);
-- Index for cleanup of expired quizzes
CREATE INDEX idx_shared_quizzes_expires_at ON public.shared_quizzes (expires_at);

-- Enable RLS
ALTER TABLE public.shared_quizzes ENABLE ROW LEVEL SECURITY;

-- Anyone can read shared quizzes (they're public by design)
CREATE POLICY "Anyone can read shared quizzes"
ON public.shared_quizzes FOR SELECT
USING (true);

-- Anyone can create shared quizzes (no auth required)
CREATE POLICY "Anyone can create shared quizzes"
ON public.shared_quizzes FOR INSERT
WITH CHECK (true);

-- Anyone can update access time (for extending expiration)
CREATE POLICY "Anyone can update shared quiz access"
ON public.shared_quizzes FOR UPDATE
USING (true);

-- Allow deletion of expired quizzes
CREATE POLICY "Anyone can delete expired quizzes"
ON public.shared_quizzes FOR DELETE
USING (expires_at < now());

-- Leaderboard entries for shared quizzes
CREATE TABLE public.leaderboard_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  share_id TEXT NOT NULL REFERENCES public.shared_quizzes(share_id) ON DELETE CASCADE,
  student_name TEXT NOT NULL,
  score_percent INTEGER NOT NULL,
  earned_points NUMERIC NOT NULL,
  total_points NUMERIC NOT NULL,
  correct_count INTEGER NOT NULL DEFAULT 0,
  total_questions INTEGER NOT NULL DEFAULT 0,
  time_spent_ms BIGINT,
  completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_leaderboard_share_id ON public.leaderboard_entries (share_id);
CREATE INDEX idx_leaderboard_score ON public.leaderboard_entries (share_id, score_percent DESC);

ALTER TABLE public.leaderboard_entries ENABLE ROW LEVEL SECURITY;

-- Anyone can view leaderboard
CREATE POLICY "Anyone can view leaderboard"
ON public.leaderboard_entries FOR SELECT
USING (true);

-- Anyone can submit scores
CREATE POLICY "Anyone can submit scores"
ON public.leaderboard_entries FOR INSERT
WITH CHECK (true);

-- Function to clean up expired shared quizzes
CREATE OR REPLACE FUNCTION public.cleanup_expired_quizzes()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.shared_quizzes WHERE expires_at < now();
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;
