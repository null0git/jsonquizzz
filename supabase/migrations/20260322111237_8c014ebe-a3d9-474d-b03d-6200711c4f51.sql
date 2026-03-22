
-- Remove the overly permissive UPDATE policy and replace with a column-restricted one
-- using a SECURITY DEFINER function that only allows metadata updates

CREATE OR REPLACE FUNCTION public.update_quiz_access(p_share_id text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.shared_quizzes
  SET
    last_accessed_at = now(),
    expires_at = now() + interval '48 hours',
    access_count = access_count + 1
  WHERE share_id = p_share_id
    AND expires_at > now();
END;
$$;

-- Drop the permissive UPDATE policy
DROP POLICY IF EXISTS "Update shared quiz access metadata" ON public.shared_quizzes;

-- No public UPDATE policy needed anymore - updates go through the function
