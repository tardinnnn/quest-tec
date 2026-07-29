CREATE OR REPLACE FUNCTION public.xp_para_nivel(_nivel integer)
RETURNS integer
LANGUAGE sql
IMMUTABLE
AS $function$
  SELECT LEAST(
    FLOOR(100::numeric * POWER(1.5::numeric, LEAST(GREATEST(_nivel, 1), 200) - 1)),
    1000000::numeric
  )::integer
$function$;

CREATE OR REPLACE FUNCTION public.nivel_por_xp_total(_xp integer)
RETURNS integer
LANGUAGE plpgsql
IMMUTABLE
AS $function$
DECLARE nivel INT := 1; restante INT := GREATEST(COALESCE(_xp, 0), 0); custo INT;
BEGIN
  LOOP
    custo := public.xp_para_nivel(nivel);
    IF restante < custo THEN EXIT; END IF;
    restante := restante - custo;
    nivel := nivel + 1;
    IF nivel > 200 THEN EXIT; END IF;
  END LOOP;
  RETURN nivel;
END $function$;