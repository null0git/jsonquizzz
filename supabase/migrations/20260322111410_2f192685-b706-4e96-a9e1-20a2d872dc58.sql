
-- Block direct client inserts to leaderboard_entries (scores go through edge function now)
DROP POLICY IF EXISTS "Submit scores with validation" ON public.leaderboard_entries;

-- Only the service role (used by edge function) can insert
CREATE POLICY "No direct insert to leaderboard" ON public.leaderboard_entries FOR INSERT TO public
WITH CHECK (false);
