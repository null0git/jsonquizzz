CREATE TABLE public.android_download_stats (id boolean PRIMARY KEY DEFAULT true CHECK (id = true), download_starts bigint NOT NULL DEFAULT 0, tracking_started_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.android_download_stats TO anon, authenticated;
GRANT ALL ON public.android_download_stats TO service_role;
ALTER TABLE public.android_download_stats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Android download total" ON public.android_download_stats FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.android_download_stats (id) VALUES (true);
CREATE TABLE public.android_download_events (request_id uuid PRIMARY KEY, source text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.android_download_events TO service_role;
ALTER TABLE public.android_download_events ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.record_android_download(p_request_id uuid, p_source text) RETURNS bigint LANGUAGE plpgsql SET search_path = public AS $$
DECLARE inserted integer; total bigint;
BEGIN
 IF p_source NOT IN ('link','upload') THEN RAISE EXCEPTION 'Invalid download source'; END IF;
 INSERT INTO public.android_download_events(request_id,source) VALUES(p_request_id,p_source) ON CONFLICT(request_id) DO NOTHING;
 GET DIAGNOSTICS inserted = ROW_COUNT;
 IF inserted = 1 THEN
 UPDATE public.android_download_stats SET download_starts = download_starts + 1 WHERE id = true RETURNING download_starts INTO total;
 ELSE
 SELECT download_starts INTO total FROM public.android_download_stats WHERE id = true;
 END IF;
 RETURN total;
END; $$;
REVOKE ALL ON FUNCTION public.record_android_download(uuid,text) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.record_android_download(uuid,text) TO service_role;
ALTER PUBLICATION supabase_realtime ADD TABLE public.android_download_stats;