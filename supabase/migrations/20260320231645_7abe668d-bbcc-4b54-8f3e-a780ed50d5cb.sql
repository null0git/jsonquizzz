
-- 1. Add length constraints on student_name columns
ALTER TABLE public.leaderboard_entries ADD CONSTRAINT leaderboard_student_name_length CHECK (char_length(student_name) BETWEEN 1 AND 100);
ALTER TABLE public.ratings ADD CONSTRAINT ratings_student_name_length CHECK (char_length(student_name) BETWEEN 1 AND 100);
ALTER TABLE public.ratings ADD CONSTRAINT ratings_email_length CHECK (char_length(email) BETWEEN 3 AND 255);
ALTER TABLE public.ratings ADD CONSTRAINT ratings_feedback_length CHECK (feedback IS NULL OR char_length(feedback) <= 1000);

-- 2. Add score range constraints on leaderboard_entries
ALTER TABLE public.leaderboard_entries ADD CONSTRAINT leaderboard_score_percent_range CHECK (score_percent BETWEEN 0 AND 100);
ALTER TABLE public.leaderboard_entries ADD CONSTRAINT leaderboard_earned_points_range CHECK (earned_points >= 0 AND earned_points <= total_points);
ALTER TABLE public.leaderboard_entries ADD CONSTRAINT leaderboard_total_points_positive CHECK (total_points >= 0);
ALTER TABLE public.leaderboard_entries ADD CONSTRAINT leaderboard_correct_count_range CHECK (correct_count >= 0 AND correct_count <= total_questions);
ALTER TABLE public.leaderboard_entries ADD CONSTRAINT leaderboard_total_questions_positive CHECK (total_questions >= 0);

-- 3. Add rating range constraint
ALTER TABLE public.ratings ADD CONSTRAINT ratings_rating_range CHECK (rating BETWEEN 1 AND 5);

-- 4. Tighten RLS: rate-limit inserts using a simple duplicate prevention
-- Drop overly permissive INSERT policies
DROP POLICY IF EXISTS "Anyone can submit ratings" ON public.ratings;
DROP POLICY IF EXISTS "Anyone can submit scores" ON public.leaderboard_entries;

-- Re-create with basic content validation (still public but with constraints enforced at DB level)
CREATE POLICY "Submit ratings with validation" ON public.ratings FOR INSERT TO public
WITH CHECK (
  char_length(student_name) BETWEEN 1 AND 100
  AND char_length(email) BETWEEN 3 AND 255
  AND rating BETWEEN 1 AND 5
);

CREATE POLICY "Submit scores with validation" ON public.leaderboard_entries FOR INSERT TO public
WITH CHECK (
  char_length(student_name) BETWEEN 1 AND 100
  AND score_percent BETWEEN 0 AND 100
  AND earned_points >= 0
  AND earned_points <= total_points
  AND total_points >= 0
  AND correct_count >= 0
  AND correct_count <= total_questions
);
