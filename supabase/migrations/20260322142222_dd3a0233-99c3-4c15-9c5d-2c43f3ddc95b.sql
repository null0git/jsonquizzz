
-- Add RLS policies to quiz_creation_rate_limits to satisfy linter (deny all public access)
CREATE POLICY "No public access to quiz creation rate limits" ON public.quiz_creation_rate_limits FOR SELECT USING (false);
CREATE POLICY "No public insert to quiz creation rate limits" ON public.quiz_creation_rate_limits FOR INSERT WITH CHECK (false);
