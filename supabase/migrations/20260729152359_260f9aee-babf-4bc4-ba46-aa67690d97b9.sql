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
  IF NOT FOUND THEN RAISE EXCEPTION 'profile not found'; END IF;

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