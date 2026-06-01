CREATE OR REPLACE FUNCTION public.verify_admin_password(p_identifier text, p_password text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  stored text;
BEGIN
  SELECT password_hash INTO stored
  FROM public.admin_credentials
  WHERE email = p_identifier OR username = p_identifier
  LIMIT 1;
  IF stored IS NULL THEN
    RETURN false;
  END IF;
  RETURN stored = crypt(p_password, stored);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.verify_admin_password(text, text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.hash_admin_password(p_password text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  RETURN crypt(p_password, gen_salt('bf', 10));
END;
$$;
REVOKE EXECUTE ON FUNCTION public.hash_admin_password(text) FROM PUBLIC, anon, authenticated;