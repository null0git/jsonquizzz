ALTER VIEW public.ratings_public SET (security_invoker = false);
REVOKE ALL ON public.ratings FROM anon, authenticated;
GRANT INSERT ON public.ratings TO anon, authenticated;
GRANT SELECT ON public.ratings_public TO anon, authenticated;