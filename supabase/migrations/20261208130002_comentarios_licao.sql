-- =========================================
-- Discussão por lição (substitui a caixa decorativa da página de lição)
-- =========================================
CREATE TABLE IF NOT EXISTS public.comentarios_licao (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  licao_id UUID NOT NULL REFERENCES public.licoes(id) ON DELETE CASCADE,
  conteudo TEXT NOT NULL CHECK (char_length(conteudo) BETWEEN 1 AND 500),
  username TEXT,
  display_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_comentarios_licao ON public.comentarios_licao(licao_id, created_at DESC);
GRANT SELECT ON public.comentarios_licao TO authenticated, anon;
GRANT INSERT, UPDATE, DELETE ON public.comentarios_licao TO authenticated;
GRANT ALL ON public.comentarios_licao TO service_role;
ALTER TABLE public.comentarios_licao ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Comentários são públicos" ON public.comentarios_licao;
CREATE POLICY "Comentários são públicos" ON public.comentarios_licao FOR SELECT USING (true);
DROP POLICY IF EXISTS "Usuário comenta" ON public.comentarios_licao;
CREATE POLICY "Usuário comenta" ON public.comentarios_licao FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Usuário edita seu comentário" ON public.comentarios_licao;
CREATE POLICY "Usuário edita seu comentário" ON public.comentarios_licao FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Usuário apaga seu comentário" ON public.comentarios_licao;
CREATE POLICY "Usuário apaga seu comentário" ON public.comentarios_licao FOR DELETE USING (auth.uid() = user_id);
