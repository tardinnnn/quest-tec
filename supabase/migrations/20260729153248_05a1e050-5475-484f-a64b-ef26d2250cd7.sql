CREATE OR REPLACE FUNCTION public.ensure_profile()
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _uid UUID := auth.uid();
  _email TEXT := COALESCE(auth.jwt()->>'email', '');
  _meta JSONB := COALESCE(auth.jwt()->'user_metadata', '{}'::jsonb);
  _base TEXT;
  _final TEXT;
  _attempt INT := 0;
  _prof public.profiles;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;

  SELECT * INTO _prof FROM public.profiles WHERE id = _uid;
  IF FOUND THEN RETURN _prof; END IF;

  _base := COALESCE(NULLIF(_meta->>'username',''), NULLIF(split_part(_email,'@',1),''), 'user');
  _base := regexp_replace(lower(_base), '[^a-z0-9_]', '', 'g');
  IF _base = '' THEN _base := 'user'; END IF;
  _final := _base;
  WHILE EXISTS(SELECT 1 FROM public.profiles WHERE username = _final) LOOP
    _attempt := _attempt + 1;
    _final := _base || _attempt::text;
  END LOOP;

  INSERT INTO public.profiles (id, username, display_name, avatar_url, timezone)
  VALUES (_uid, _final, COALESCE(NULLIF(_meta->>'display_name',''), _final), _meta->>'avatar_url',
          COALESCE(NULLIF(_meta->>'timezone',''), 'America/Sao_Paulo'))
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role) VALUES (_uid, 'user')
  ON CONFLICT (user_id, role) DO NOTHING;

  SELECT * INTO _prof FROM public.profiles WHERE id = _uid;
  RETURN _prof;
END $$;

GRANT EXECUTE ON FUNCTION public.ensure_profile() TO authenticated;

CREATE OR REPLACE FUNCTION public.conceder_xp(_atividade_tipo text, _atividade_ref text, _xp integer, _client_tz text DEFAULT NULL::text)
 RETURNS TABLE(xp_ganho integer, xp_total integer, nivel_novo integer, subiu_nivel boolean, streak_atual integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _uid UUID := auth.uid();
  _tz TEXT;
  _hoje DATE;
  _prof RECORD;
  _nivel_antigo INT;
  _nivel_novo INT;
  _novo_streak INT;
  _novo_xp_total INT;
  _inserted BOOLEAN := false;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;

  SELECT * INTO _prof FROM public.profiles p WHERE p.id = _uid;
  IF NOT FOUND THEN
    PERFORM public.ensure_profile();
    SELECT * INTO _prof FROM public.profiles p WHERE p.id = _uid;
    IF NOT FOUND THEN RAISE EXCEPTION 'profile not found'; END IF;
  END IF;

  _tz := COALESCE(_client_tz, _prof.timezone, 'America/Sao_Paulo');
  _hoje := (now() AT TIME ZONE _tz)::date;

  BEGIN
    INSERT INTO public.xp_events (user_id, atividade_tipo, atividade_ref, xp)
    VALUES (_uid, _atividade_tipo, _atividade_ref, _xp);
    _inserted := true;
  EXCEPTION WHEN unique_violation THEN
    _inserted := false;
  END;

  IF NOT _inserted THEN
    RETURN QUERY SELECT 0, _prof.xp_total, _prof.nivel, false, _prof.streak_atual;
    RETURN;
  END IF;

  IF _prof.ultimo_dia_estudo IS NULL THEN
    _novo_streak := 1;
  ELSIF _prof.ultimo_dia_estudo = _hoje THEN
    _novo_streak := _prof.streak_atual;
  ELSIF _prof.ultimo_dia_estudo = _hoje - INTERVAL '1 day' THEN
    _novo_streak := _prof.streak_atual + 1;
  ELSE
    _novo_streak := 1;
  END IF;

  _nivel_antigo := _prof.nivel;
  _novo_xp_total := _prof.xp_total + _xp;
  _nivel_novo := public.nivel_por_xp_total(_novo_xp_total);

  UPDATE public.profiles SET
    xp_total = _novo_xp_total,
    nivel = _nivel_novo,
    streak_atual = _novo_streak,
    streak_maximo = GREATEST(_prof.streak_maximo, _novo_streak),
    ultimo_dia_estudo = _hoje,
    timezone = _tz,
    updated_at = now()
  WHERE id = _uid;

  RETURN QUERY SELECT _xp, _novo_xp_total, _nivel_novo, (_nivel_novo > _nivel_antigo), _novo_streak;
END $function$;

INSERT INTO public.profiles (id, username, display_name, timezone)
SELECT u.id,
       regexp_replace(lower(COALESCE(NULLIF(split_part(u.email,'@',1),''), 'user')), '[^a-z0-9_]','','g') || '_' || left(replace(u.id::text,'-',''), 6),
       COALESCE(NULLIF(u.raw_user_meta_data->>'display_name',''), split_part(u.email,'@',1), 'Usuário'),
       'America/Sao_Paulo'
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE p.id IS NULL;

INSERT INTO public.user_roles (user_id, role)
SELECT u.id, 'user' FROM auth.users u
LEFT JOIN public.user_roles r ON r.user_id = u.id
WHERE r.user_id IS NULL;