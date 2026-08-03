CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TABLE public.about_profile (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_visible boolean NOT NULL DEFAULT true,
  name text NOT NULL DEFAULT '',
  name_visible boolean NOT NULL DEFAULT true,
  headline text NOT NULL DEFAULT '',
  headline_visible boolean NOT NULL DEFAULT true,
  avatar_url text NOT NULL DEFAULT '',
  avatar_visible boolean NOT NULL DEFAULT true,
  bio text NOT NULL DEFAULT '',
  bio_visible boolean NOT NULL DEFAULT true,
  why_built text NOT NULL DEFAULT '',
  why_built_visible boolean NOT NULL DEFAULT true,
  mission text NOT NULL DEFAULT '',
  mission_visible boolean NOT NULL DEFAULT true,
  platform_info text NOT NULL DEFAULT '',
  platform_info_visible boolean NOT NULL DEFAULT true,
  email text NOT NULL DEFAULT '',
  email_visible boolean NOT NULL DEFAULT true,
  location text NOT NULL DEFAULT '',
  location_visible boolean NOT NULL DEFAULT true,
  links_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.about_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL DEFAULT '',
  url text NOT NULL DEFAULT '',
  icon text NOT NULL DEFAULT 'link',
  sort_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.about_profile TO anon, authenticated;
GRANT ALL ON public.about_profile TO service_role;
GRANT SELECT ON public.about_links TO anon, authenticated;
GRANT ALL ON public.about_links TO service_role;

ALTER TABLE public.about_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.about_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "About profile is publicly readable"
  ON public.about_profile FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Visible about links are publicly readable"
  ON public.about_links FOR SELECT TO anon, authenticated USING (is_visible = true);

CREATE TRIGGER about_profile_updated_at BEFORE UPDATE ON public.about_profile
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER about_links_updated_at BEFORE UPDATE ON public.about_links
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.about_profile (name, headline, bio, why_built, mission, platform_info)
VALUES ('', '', '', '', '', '');