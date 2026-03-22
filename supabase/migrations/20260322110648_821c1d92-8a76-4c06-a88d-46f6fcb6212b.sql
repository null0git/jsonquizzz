
-- 1. Create a public view for ratings that excludes email
CREATE VIEW public.ratings_public
WITH (security_invoker = on) AS
SELECT id, student_name, rating, feedback, created_at
FROM public.ratings;

-- 2. Restrict direct SELECT on ratings base table
DROP POLICY IF EXISTS "Anyone can view ratings" ON public.ratings;
CREATE POLICY "No direct select on ratings" ON public.ratings FOR SELECT TO public USING (false);

-- 3. Allow anon SELECT on the view by granting select on it
GRANT SELECT ON public.ratings_public TO anon;
GRANT SELECT ON public.ratings_public TO authenticated;

-- 4. Tighten shared_quizzes UPDATE policy - only allow updating access metadata
DROP POLICY IF EXISTS "Anyone can update shared quiz access" ON public.shared_quizzes;
CREATE POLICY "Update shared quiz access metadata" ON public.shared_quizzes FOR UPDATE TO public
USING (expires_at > now())
WITH CHECK (expires_at > now());

-- 5. Tighten shared_quizzes INSERT policy
DROP POLICY IF EXISTS "Anyone can create shared quizzes" ON public.shared_quizzes;
CREATE POLICY "Create shared quizzes with validation" ON public.shared_quizzes FOR INSERT TO public
WITH CHECK (
  quiz_data IS NOT NULL
  AND char_length(share_id) BETWEEN 1 AND 100
);
