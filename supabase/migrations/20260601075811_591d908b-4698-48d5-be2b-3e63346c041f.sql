-- ============ Extensions ============
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============ Tables ============

-- courses
CREATE TABLE public.courses (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text,
  thumbnail_url text,
  banner_url text,
  difficulty text NOT NULL DEFAULT 'beginner',
  duration_minutes integer NOT NULL DEFAULT 0,
  tags text[] NOT NULL DEFAULT '{}',
  categories text[] NOT NULL DEFAULT '{}',
  author_name text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','hidden')),
  is_featured boolean NOT NULL DEFAULT false,
  prerequisites jsonb NOT NULL DEFAULT '[]'::jsonb,
  enforce_prerequisites boolean NOT NULL DEFAULT false,
  materials jsonb NOT NULL DEFAULT '[]'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_courses_status ON public.courses(status);
CREATE INDEX idx_courses_featured ON public.courses(is_featured) WHERE is_featured = true;
GRANT SELECT ON public.courses TO anon, authenticated;
GRANT ALL ON public.courses TO service_role;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view published courses"
  ON public.courses FOR SELECT TO public
  USING (status = 'published');

-- course_modules
CREATE TABLE public.course_modules (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_course_modules_course ON public.course_modules(course_id, sort_order);
GRANT SELECT ON public.course_modules TO anon, authenticated;
GRANT ALL ON public.course_modules TO service_role;
ALTER TABLE public.course_modules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view modules of published courses"
  ON public.course_modules FOR SELECT TO public
  USING (EXISTS (
    SELECT 1 FROM public.courses c
    WHERE c.id = course_modules.course_id AND c.status = 'published'
  ));

-- lessons
CREATE TABLE public.lessons (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  module_id uuid NOT NULL REFERENCES public.course_modules(id) ON DELETE CASCADE,
  title text NOT NULL,
  content_type text NOT NULL DEFAULT 'markdown' CHECK (content_type IN ('markdown','html','text')),
  content text NOT NULL DEFAULT '',
  video_url text,
  embedded_quiz jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_lessons_module ON public.lessons(module_id, sort_order);
GRANT SELECT ON public.lessons TO anon, authenticated;
GRANT ALL ON public.lessons TO service_role;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view lessons of published courses"
  ON public.lessons FOR SELECT TO public
  USING (EXISTS (
    SELECT 1
    FROM public.course_modules m
    JOIN public.courses c ON c.id = m.course_id
    WHERE m.id = lessons.module_id AND c.status = 'published'
  ));

-- course_ratings
CREATE TABLE public.course_ratings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  student_name text NOT NULL,
  email text NOT NULL,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  feedback text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_course_ratings_course ON public.course_ratings(course_id);
GRANT INSERT ON public.course_ratings TO anon, authenticated;
GRANT ALL ON public.course_ratings TO service_role;
ALTER TABLE public.course_ratings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "No direct select on course ratings"
  ON public.course_ratings FOR SELECT TO public USING (false);
CREATE POLICY "Submit course ratings with validation"
  ON public.course_ratings FOR INSERT TO public
  WITH CHECK (
    char_length(student_name) BETWEEN 1 AND 100
    AND char_length(email) BETWEEN 3 AND 255
    AND rating BETWEEN 1 AND 5
    AND (feedback IS NULL OR char_length(feedback) <= 2000)
  );

-- public-safe ratings view (no email)
CREATE VIEW public.course_ratings_public
WITH (security_invoker = true) AS
SELECT id, course_id, student_name, rating, feedback, created_at
FROM public.course_ratings;
GRANT SELECT ON public.course_ratings_public TO anon, authenticated;

-- admin_credentials (single row)
CREATE TABLE public.admin_credentials (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email text NOT NULL,
  username text NOT NULL,
  password_hash text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.admin_credentials TO service_role;
ALTER TABLE public.admin_credentials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "No public access to admin credentials"
  ON public.admin_credentials FOR ALL TO public
  USING (false) WITH CHECK (false);

-- Seed admin credentials with bcrypt hash of provided password
INSERT INTO public.admin_credentials (email, username, password_hash)
VALUES (
  'amirpubgplayer1@gmail.com',
  'amir535s5',
  crypt('AmirKali@46', gen_salt('bf', 10))
);

-- admin_login_rate_limits
CREATE TABLE public.admin_login_rate_limits (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_ip text NOT NULL,
  attempted_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_admin_login_rate_limits_ip ON public.admin_login_rate_limits(client_ip, attempted_at);
GRANT ALL ON public.admin_login_rate_limits TO service_role;
ALTER TABLE public.admin_login_rate_limits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "No public access to admin login rate limits"
  ON public.admin_login_rate_limits FOR ALL TO public
  USING (false) WITH CHECK (false);

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER trg_courses_updated BEFORE UPDATE ON public.courses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_course_modules_updated BEFORE UPDATE ON public.course_modules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_lessons_updated BEFORE UPDATE ON public.lessons
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_admin_credentials_updated BEFORE UPDATE ON public.admin_credentials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ Storage bucket ============
INSERT INTO storage.buckets (id, name, public)
VALUES ('course-media', 'course-media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can read course media"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'course-media');