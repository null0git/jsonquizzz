
-- Rate limiting table for submit-score endpoint
CREATE TABLE public.submission_rate_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  share_id text NOT NULL,
  client_ip text NOT NULL,
  submitted_at timestamptz NOT NULL DEFAULT now()
);

-- Index for fast lookups
CREATE INDEX idx_rate_limits_lookup ON public.submission_rate_limits (share_id, client_ip, submitted_at);

-- Auto-cleanup old rate limit entries (older than 2 hours)
CREATE OR REPLACE FUNCTION public.cleanup_rate_limits()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  DELETE FROM public.submission_rate_limits WHERE submitted_at < now() - interval '2 hours';
END;
$$;

-- RLS: no public access to rate limits table
ALTER TABLE public.submission_rate_limits ENABLE ROW LEVEL SECURITY;

-- Unique constraint to prevent duplicate student names per quiz
ALTER TABLE public.leaderboard_entries ADD CONSTRAINT unique_share_student UNIQUE (share_id, student_name);
