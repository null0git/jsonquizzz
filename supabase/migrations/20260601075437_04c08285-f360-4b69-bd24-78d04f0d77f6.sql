DROP VIEW IF EXISTS public.ratings_public;
CREATE VIEW public.ratings_public
WITH (security_invoker = true) AS
SELECT id, student_name, rating, feedback, created_at
FROM public.ratings;
GRANT SELECT ON public.ratings_public TO anon, authenticated;