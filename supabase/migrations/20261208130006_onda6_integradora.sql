-- =========================================
-- ONDA 6: projeto integrador, certificados e ranking semanal
-- =========================================

-- ---------- CERTIFICADOS ----------
CREATE TABLE IF NOT EXISTS public.certificados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  trilha_id UUID REFERENCES public.trilhas(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,          -- slug da trilha ou 'projeto-final'
  titulo TEXT NOT NULL,
  codigo TEXT NOT NULL UNIQUE, -- código público de verificação (ex.: NQ-XXXXXX)
  emitido_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, slug)
);
GRANT SELECT ON public.certificados TO authenticated, anon;
GRANT INSERT, UPDATE, DELETE ON public.certificados TO authenticated;
GRANT ALL ON public.certificados TO service_role;
ALTER TABLE public.certificados ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Certificados são verificáveis publicamente" ON public.certificados;
CREATE POLICY "Certificados são verificáveis publicamente" ON public.certificados FOR SELECT USING (true);
DROP POLICY IF EXISTS "Usuário emite seu certificado" ON public.certificados;
CREATE POLICY "Usuário emite seu certificado" ON public.certificados FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Usuário revoga seu certificado" ON public.certificados;
CREATE POLICY "Usuário revoga seu certificado" ON public.certificados FOR DELETE USING (auth.uid() = user_id);

-- ---------- PROGRESSO DO PROJETO INTEGRADOR ----------
CREATE TABLE IF NOT EXISTS public.projeto_progresso (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  etapa TEXT NOT NULL, -- requisitos|design|frontend|backend|qualidade|mobile
  url TEXT,
  concluida BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, etapa)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projeto_progresso TO authenticated;
GRANT ALL ON public.projeto_progresso TO service_role;
ALTER TABLE public.projeto_progresso ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Usuário vê seu progresso do projeto" ON public.projeto_progresso;
CREATE POLICY "Usuário vê seu progresso do projeto" ON public.projeto_progresso FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Usuário salva seu progresso do projeto" ON public.projeto_progresso;
CREATE POLICY "Usuário salva seu progresso do projeto" ON public.projeto_progresso FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Usuário atualiza seu progresso do projeto" ON public.projeto_progresso;
CREATE POLICY "Usuário atualiza seu progresso do projeto" ON public.projeto_progresso FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Usuário apaga seu progresso do projeto" ON public.projeto_progresso;
CREATE POLICY "Usuário apaga seu progresso do projeto" ON public.projeto_progresso FOR DELETE USING (auth.uid() = user_id);

-- ---------- RANKING SEMANAL (últimos 7 dias, a partir de xp_events) ----------
CREATE OR REPLACE FUNCTION public.ranking_semanal()
RETURNS TABLE (
  user_id UUID,
  username TEXT,
  display_name TEXT,
  nivel INTEGER,
  xp_semana BIGINT,
  licoes_semana BIGINT
)
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT
    p.id AS user_id,
    p.username AS username,
    p.display_name AS display_name,
    p.nivel AS nivel,
    COALESCE(SUM(xe.xp), 0)::BIGINT AS xp_semana,
    COUNT(DISTINCT xe.atividade_ref) FILTER (WHERE xe.atividade_tipo = 'licao_completa')::BIGINT AS licoes_semana
  FROM public.profiles p
  LEFT JOIN public.xp_events xe
    ON xe.user_id = p.id
   AND xe.created_at >= now() - INTERVAL '7 days'
  GROUP BY p.id, p.username, p.display_name, p.nivel
  HAVING COALESCE(SUM(xe.xp), 0) > 0
  ORDER BY xp_semana DESC
  LIMIT 50
$$;
GRANT EXECUTE ON FUNCTION public.ranking_semanal() TO authenticated, anon;
