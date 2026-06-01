REVOKE EXECUTE ON FUNCTION public.cleanup_expired_quizzes() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.cleanup_rate_limits() FROM PUBLIC, anon, authenticated;