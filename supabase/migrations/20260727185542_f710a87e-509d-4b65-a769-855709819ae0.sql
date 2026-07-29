
-- =========================================
-- ENUMS
-- =========================================
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
CREATE TYPE public.subscription_tier AS ENUM ('trial', 'free', 'premium');
CREATE TYPE public.licao_tipo AS ENUM ('teoria', 'quiz', 'codigo');

-- =========================================
-- PROFILES
-- =========================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  timezone TEXT NOT NULL DEFAULT 'America/Sao_Paulo',
  xp_total INTEGER NOT NULL DEFAULT 0,
  nivel INTEGER NOT NULL DEFAULT 1,
  streak_atual INTEGER NOT NULL DEFAULT 0,
  streak_maximo INTEGER NOT NULL DEFAULT 0,
  ultimo_dia_estudo DATE,
  tier public.subscription_tier NOT NULL DEFAULT 'trial',
  trial_ends_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '7 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT ON public.profiles TO anon;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles são públicos para leitura" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Usuário edita seu próprio perfil" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Usuário insere seu próprio perfil" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- =========================================
-- USER ROLES (separado por segurança)
-- =========================================
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Usuários veem seus próprios papéis" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- =========================================
-- FUNÇÃO DE ACESSO (tier + trial)
-- =========================================
CREATE OR REPLACE FUNCTION public.effective_tier(_user_id UUID)
RETURNS public.subscription_tier LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN p.tier = 'premium' THEN 'premium'::public.subscription_tier
    WHEN p.tier = 'trial' AND p.trial_ends_at > now() THEN 'trial'::public.subscription_tier
    ELSE 'free'::public.subscription_tier
  END
  FROM public.profiles p WHERE p.id = _user_id
$$;

CREATE OR REPLACE FUNCTION public.can_access_premium(_user_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.effective_tier(_user_id) IN ('trial','premium')
$$;

-- =========================================
-- TRILHAS E LIÇÕES
-- =========================================
CREATE TABLE public.trilhas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  titulo TEXT NOT NULL,
  descricao TEXT,
  cor TEXT NOT NULL DEFAULT '#a855f7',
  icone TEXT,
  ordem INTEGER NOT NULL DEFAULT 0,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.trilhas TO authenticated, anon;
GRANT ALL ON public.trilhas TO service_role;
ALTER TABLE public.trilhas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Trilhas ativas são públicas" ON public.trilhas FOR SELECT USING (ativo = true);

CREATE TABLE public.licoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trilha_id UUID NOT NULL REFERENCES public.trilhas(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  titulo TEXT NOT NULL,
  tipo public.licao_tipo NOT NULL DEFAULT 'teoria',
  conteudo_teorico TEXT,
  quiz JSONB,
  xp_recompensa INTEGER NOT NULL DEFAULT 10,
  ordem INTEGER NOT NULL DEFAULT 0,
  requer_premium BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(trilha_id, slug)
);
GRANT SELECT ON public.licoes TO authenticated, anon;
GRANT ALL ON public.licoes TO service_role;
ALTER TABLE public.licoes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Lições são públicas" ON public.licoes FOR SELECT USING (true);

-- =========================================
-- XP EVENTS (anti-cheat idempotente)
-- =========================================
CREATE TABLE public.xp_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  atividade_tipo TEXT NOT NULL, -- 'licao_completa' | 'daily_bonus' | 'quiz'
  atividade_ref TEXT NOT NULL,  -- ex: licao_id
  xp INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, atividade_tipo, atividade_ref) -- IDEMPOTÊNCIA
);
GRANT SELECT, INSERT ON public.xp_events TO authenticated;
GRANT ALL ON public.xp_events TO service_role;
ALTER TABLE public.xp_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Usuário vê seus XP events" ON public.xp_events FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Usuário insere seus XP events" ON public.xp_events FOR INSERT WITH CHECK (auth.uid() = user_id);

-- =========================================
-- FEED SOCIAL
-- =========================================
CREATE TABLE public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  conteudo TEXT NOT NULL CHECK (char_length(conteudo) BETWEEN 1 AND 500),
  likes_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.posts TO authenticated;
GRANT SELECT ON public.posts TO anon;
GRANT ALL ON public.posts TO service_role;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Posts são públicos" ON public.posts FOR SELECT USING (true);
CREATE POLICY "Usuário cria seus posts" ON public.posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuário edita seus posts" ON public.posts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Usuário apaga seus posts" ON public.posts FOR DELETE USING (auth.uid() = user_id);

CREATE TABLE public.post_likes (
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);
GRANT SELECT, INSERT, DELETE ON public.post_likes TO authenticated;
GRANT ALL ON public.post_likes TO service_role;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Likes são públicos para leitura" ON public.post_likes FOR SELECT USING (true);
CREATE POLICY "Usuário curte" ON public.post_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuário descurte" ON public.post_likes FOR DELETE USING (auth.uid() = user_id);

-- Trigger contador
CREATE OR REPLACE FUNCTION public.tick_post_likes()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.posts SET likes_count = likes_count + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.posts SET likes_count = GREATEST(likes_count - 1, 0) WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END $$;
CREATE TRIGGER trg_post_likes_count
AFTER INSERT OR DELETE ON public.post_likes
FOR EACH ROW EXECUTE FUNCTION public.tick_post_likes();

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.posts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.post_likes;

-- =========================================
-- CRIAÇÃO AUTO DE PERFIL AO SIGNUP
-- =========================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  base_username TEXT;
  final_username TEXT;
  attempt INT := 0;
BEGIN
  base_username := COALESCE(
    NEW.raw_user_meta_data->>'username',
    split_part(NEW.email, '@', 1),
    'user'
  );
  base_username := regexp_replace(lower(base_username), '[^a-z0-9_]', '', 'g');
  IF base_username = '' THEN base_username := 'user'; END IF;
  final_username := base_username;
  WHILE EXISTS(SELECT 1 FROM public.profiles WHERE username = final_username) LOOP
    attempt := attempt + 1;
    final_username := base_username || attempt::text;
  END LOOP;

  INSERT INTO public.profiles (id, username, display_name, avatar_url, timezone)
  VALUES (
    NEW.id,
    final_username,
    COALESCE(NEW.raw_user_meta_data->>'display_name', final_username),
    NEW.raw_user_meta_data->>'avatar_url',
    COALESCE(NEW.raw_user_meta_data->>'timezone', 'America/Sao_Paulo')
  );

  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END $$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =========================================
-- ENGINE DE XP + STREAK (idempotente)
-- =========================================
-- xp requerido por nível: exponencial: xp_para(nivel) = floor(100 * 1.5^(nivel-1))
CREATE OR REPLACE FUNCTION public.xp_para_nivel(_nivel INTEGER)
RETURNS INTEGER LANGUAGE SQL IMMUTABLE AS $$
  SELECT FLOOR(100 * POWER(1.5, GREATEST(_nivel,1) - 1))::INTEGER
$$;

CREATE OR REPLACE FUNCTION public.nivel_por_xp_total(_xp INTEGER)
RETURNS INTEGER LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE nivel INT := 1; restante INT := _xp; custo INT;
BEGIN
  LOOP
    custo := FLOOR(100 * POWER(1.5, nivel - 1))::INTEGER;
    IF restante < custo THEN EXIT; END IF;
    restante := restante - custo;
    nivel := nivel + 1;
    IF nivel > 200 THEN EXIT; END IF;
  END LOOP;
  RETURN nivel;
END $$;

-- Concede XP idempotentemente e atualiza streak baseado no timezone do cliente.
-- Retorna: xp_ganho, xp_total, nivel_novo, subiu_nivel, streak_atual
CREATE OR REPLACE FUNCTION public.conceder_xp(
  _atividade_tipo TEXT,
  _atividade_ref TEXT,
  _xp INTEGER,
  _client_tz TEXT DEFAULT NULL
)
RETURNS TABLE (
  xp_ganho INTEGER,
  xp_total INTEGER,
  nivel_novo INTEGER,
  subiu_nivel BOOLEAN,
  streak_atual INTEGER
) LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _uid UUID := auth.uid();
  _tz TEXT;
  _hoje DATE;
  _prof RECORD;
  _nivel_antigo INT;
  _nivel_novo INT;
  _novo_streak INT;
  _inserted BOOLEAN := false;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;

  SELECT * INTO _prof FROM public.profiles WHERE id = _uid;
  _tz := COALESCE(_client_tz, _prof.timezone, 'America/Sao_Paulo');
  _hoje := (now() AT TIME ZONE _tz)::date;

  -- INSERT idempotente (UNIQUE cobre)
  BEGIN
    INSERT INTO public.xp_events (user_id, atividade_tipo, atividade_ref, xp)
    VALUES (_uid, _atividade_tipo, _atividade_ref, _xp);
    _inserted := true;
  EXCEPTION WHEN unique_violation THEN
    _inserted := false;
  END;

  IF NOT _inserted THEN
    -- já ganhou: retorna estado atual sem alterar
    RETURN QUERY SELECT 0, _prof.xp_total, _prof.nivel, false, _prof.streak_atual;
    RETURN;
  END IF;

  -- Atualiza streak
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
  _nivel_novo := public.nivel_por_xp_total(_prof.xp_total + _xp);

  UPDATE public.profiles SET
    xp_total = xp_total + _xp,
    nivel = _nivel_novo,
    streak_atual = _novo_streak,
    streak_maximo = GREATEST(streak_maximo, _novo_streak),
    ultimo_dia_estudo = _hoje,
    timezone = _tz,
    updated_at = now()
  WHERE id = _uid;

  RETURN QUERY SELECT _xp, (_prof.xp_total + _xp), _nivel_novo, (_nivel_novo > _nivel_antigo), _novo_streak;
END $$;

GRANT EXECUTE ON FUNCTION public.conceder_xp(TEXT, TEXT, INTEGER, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.effective_tier(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_access_premium(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.xp_para_nivel(INTEGER) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.nivel_por_xp_total(INTEGER) TO authenticated, anon;

-- =========================================
-- SEEDS: Trilhas e lições
-- =========================================
INSERT INTO public.trilhas (slug, titulo, descricao, cor, icone, ordem) VALUES
('python',     'Python',     'Aprenda a linguagem mais usada no mundo do dado e IA.', '#a855f7', 'Snake',   1),
('javascript', 'JavaScript', 'Domine a linguagem da web moderna.',                      '#22c55e', 'Braces',  2),
('logica',     'Lógica',     'Base para qualquer linguagem: pensamento computacional.', '#eab308', 'Brain',   3);

-- Lições Python
INSERT INTO public.licoes (trilha_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium)
SELECT t.id, 'ola-mundo', 'Olá, Mundo!', 'quiz',
  'Em Python, imprimimos texto na tela usando a função <code>print()</code>. Exemplo: <code>print("Olá, Mundo!")</code>',
  '{"pergunta":"Qual função imprime texto no Python?","opcoes":["echo()","print()","console.log()","write()"],"resposta":1}'::jsonb,
  15, 1, false FROM public.trilhas t WHERE t.slug='python';

INSERT INTO public.licoes (trilha_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium)
SELECT t.id, 'variaveis', 'Variáveis', 'quiz',
  'Variáveis guardam valores. Ex: <code>idade = 25</code>. Python descobre o tipo sozinho.',
  '{"pergunta":"Como declarar uma variável idade valendo 25?","opcoes":["var idade = 25","let idade = 25","idade = 25","int idade = 25;"],"resposta":2}'::jsonb,
  20, 2, false FROM public.trilhas t WHERE t.slug='python';

INSERT INTO public.licoes (trilha_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium)
SELECT t.id, 'if-else', 'If / Else', 'quiz',
  'Estruturas condicionais decidem o caminho do código. <br><code>if idade >= 18:<br>&nbsp;&nbsp;print("Adulto")<br>else:<br>&nbsp;&nbsp;print("Menor")</code>',
  '{"pergunta":"Qual símbolo termina a linha do if em Python?","opcoes":[";",":","{","->"],"resposta":1}'::jsonb,
  25, 3, true FROM public.trilhas t WHERE t.slug='python';

-- Lições JavaScript
INSERT INTO public.licoes (trilha_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium)
SELECT t.id, 'console-log', 'console.log', 'quiz',
  'Em JavaScript, mostramos texto no console com <code>console.log("oi")</code>.',
  '{"pergunta":"Como imprimir no console em JS?","opcoes":["print(\"oi\")","echo \"oi\"","console.log(\"oi\")","System.out"],"resposta":2}'::jsonb,
  15, 1, false FROM public.trilhas t WHERE t.slug='javascript';

INSERT INTO public.licoes (trilha_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium)
SELECT t.id, 'let-const', 'let vs const', 'quiz',
  '<code>let</code> pode ser reatribuído, <code>const</code> não. Prefira <code>const</code> por padrão.',
  '{"pergunta":"Qual NÃO pode ser reatribuída?","opcoes":["var","let","const","nenhuma"],"resposta":2}'::jsonb,
  20, 2, false FROM public.trilhas t WHERE t.slug='javascript';

INSERT INTO public.licoes (trilha_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium)
SELECT t.id, 'funcoes', 'Funções', 'quiz',
  'Funções agrupam código reutilizável.<br><code>const soma = (a,b) => a+b;</code>',
  '{"pergunta":"Qual é uma arrow function válida?","opcoes":["function(a,b){return a+b}","(a,b) => a+b","def soma(a,b): a+b","fn(a,b): a+b"],"resposta":1}'::jsonb,
  25, 3, true FROM public.trilhas t WHERE t.slug='javascript';

-- Lições Lógica
INSERT INTO public.licoes (trilha_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium)
SELECT t.id, 'algoritmo', 'O que é algoritmo?', 'quiz',
  'Um algoritmo é uma sequência finita de passos para resolver um problema.',
  '{"pergunta":"Uma receita de bolo é um exemplo de:","opcoes":["Variável","Algoritmo","Compilador","Objeto"],"resposta":1}'::jsonb,
  10, 1, false FROM public.trilhas t WHERE t.slug='logica';

INSERT INTO public.licoes (trilha_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium)
SELECT t.id, 'booleanos', 'Booleanos', 'quiz',
  'Valores booleanos só podem ser <code>true</code> ou <code>false</code>.',
  '{"pergunta":"Quantos valores um booleano pode ter?","opcoes":["1","2","10","infinitos"],"resposta":1}'::jsonb,
  15, 2, false FROM public.trilhas t WHERE t.slug='logica';
