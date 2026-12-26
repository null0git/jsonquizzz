CREATE TABLE public.android_app_settings (
 id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
 enabled boolean NOT NULL DEFAULT true,
 source text NOT NULL DEFAULT 'link' CHECK (source IN ('link','upload')),
 download_url text NOT NULL DEFAULT '',
 apk_path text NOT NULL DEFAULT '',
 file_name text NOT NULL DEFAULT '',
 file_size bigint,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.android_app_settings TO anon, authenticated;
GRANT ALL ON public.android_app_settings TO service_role;
ALTER TABLE public.android_app_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors read enabled Android download" ON public.android_app_settings FOR SELECT TO anon, authenticated USING (enabled = true);
INSERT INTO public.android_app_settings (id) VALUES (true);