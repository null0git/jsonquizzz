
-- Recreate the view without security_invoker so it can bypass RLS on the base table
DROP VIEW IF EXISTS public.ratings_public;
CREATE VIEW public.ratings_public AS
  SELECT id, student_name, rating, feedback, created_at FROM public.ratings;

GRANT SELECT ON public.ratings_public TO anon, authenticated;
