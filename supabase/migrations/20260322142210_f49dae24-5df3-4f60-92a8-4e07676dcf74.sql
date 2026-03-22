
-- Quiz creation rate limiting table
CREATE TABLE public.quiz_creation_rate_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_ip text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_quiz_creation_rate_limits_lookup ON public.quiz_creation_rate_limits (client_ip, created_at);

-- RLS: no public access
ALTER TABLE public.quiz_creation_rate_limits ENABLE ROW LEVEL SECURITY;

-- RLS policies for submission_rate_limits (was missing)
CREATE POLICY "No public access to submission rate limits" ON public.submission_rate_limits FOR SELECT USING (false);
CREATE POLICY "No public insert to submission rate limits" ON public.submission_rate_limits FOR INSERT WITH CHECK (false);

-- Block direct client inserts to shared_quizzes (force through edge function)
DROP POLICY IF EXISTS "Create shared quizzes with validation" ON public.shared_quizzes;
CREATE POLICY "No direct insert to shared quizzes" ON public.shared_quizzes FOR INSERT WITH CHECK (false);

-- Enable pg_cron and pg_net for scheduled cleanup
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
