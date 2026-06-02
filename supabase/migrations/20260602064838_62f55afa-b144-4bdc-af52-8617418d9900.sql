-- Add missing lesson fields used by editor & renderer
ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS duration_minutes integer NOT NULL DEFAULT 0;

-- Admin write access to modules & lessons goes through edge function (service role).
-- Public read of modules already exists; ensure same for lessons (already in place).

-- Grants (defensive — public can read via existing RLS; service_role full)
GRANT SELECT ON public.course_modules TO anon, authenticated;
GRANT SELECT ON public.lessons TO anon, authenticated;
GRANT ALL ON public.course_modules TO service_role;
GRANT ALL ON public.lessons TO service_role;
GRANT ALL ON public.courses TO service_role;