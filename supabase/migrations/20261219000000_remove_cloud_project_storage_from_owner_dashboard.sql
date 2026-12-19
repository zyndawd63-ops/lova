-- Remove project-cloud-storage and quota reporting from the owner console.
-- This migration does not delete existing records, buckets, or user files.
CREATE OR REPLACE FUNCTION public.get_lova_owner_dashboard()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'auth', 'pg_temp'
AS $function$
DECLARE
  v_users bigint;
  v_sessions bigint;
  v_created_30d bigint;
  v_active_30d bigint;
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.lova_owners o WHERE o.user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'owner_only';
  END IF;

  SELECT count(*) INTO v_users FROM auth.users;
  SELECT count(*) INTO v_sessions FROM public.lova_runtime_sessions;
  SELECT count(*) INTO v_created_30d
    FROM auth.users WHERE created_at >= now() - interval '30 days';
  SELECT count(*) INTO v_active_30d
    FROM auth.users WHERE last_sign_in_at >= now() - interval '30 days';

  RETURN jsonb_build_object(
    'registered_users', v_users,
    'new_users_30d', v_created_30d,
    'active_users_30d', v_active_30d,
    'runtime_sessions', v_sessions,
    'generated_at', now()
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_lova_owner_users()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'auth', 'pg_temp'
AS $function$
DECLARE
  v_items jsonb;
BEGIN
  IF auth.uid() IS NULL
    OR NOT EXISTS (SELECT 1 FROM public.lova_owners o WHERE o.user_id = auth.uid())
  THEN
    RAISE EXCEPTION 'owner_only';
  END IF;

  SELECT coalesce(jsonb_agg(to_jsonb(users_row) ORDER BY users_row.created_at DESC), '[]'::jsonb)
    INTO v_items
  FROM (
    SELECT
      u.id,
      u.email,
      u.created_at,
      u.last_sign_in_at
    FROM auth.users u
    ORDER BY u.created_at DESC
    LIMIT 100
  ) users_row;

  RETURN jsonb_build_object('items', v_items, 'generated_at', now());
END;
$function$;

REVOKE ALL ON FUNCTION public.get_lova_owner_dashboard() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_lova_owner_dashboard() TO authenticated;
REVOKE ALL ON FUNCTION public.get_lova_owner_users() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_lova_owner_users() TO authenticated;
