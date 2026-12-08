-- =========================================
-- ONDA 1: módulos, exercícios executáveis, submissões e progresso
-- + Trilha "Fundamentos & Lógica" (Bloco 1 do currículo)
-- =========================================

-- ---------- MÓDULOS (entre trilha e lição) ----------
CREATE TABLE IF NOT EXISTS public.modulos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trilha_id UUID NOT NULL REFERENCES public.trilhas(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  titulo TEXT NOT NULL,
  descricao TEXT,
  ordem INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(trilha_id, slug)
);
GRANT SELECT ON public.modulos TO authenticated, anon;
GRANT ALL ON public.modulos TO service_role;
ALTER TABLE public.modulos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Módulos são públicos" ON public.modulos;
CREATE POLICY "Módulos são públicos" ON public.modulos FOR SELECT USING (true);

-- ---------- LIÇÕES: campos pedagógicos e do exercício de código ----------
ALTER TABLE public.licoes ADD COLUMN IF NOT EXISTS modulo_id UUID REFERENCES public.modulos(id) ON DELETE SET NULL;
ALTER TABLE public.licoes ADD COLUMN IF NOT EXISTS objetivo TEXT;
ALTER TABLE public.licoes ADD COLUMN IF NOT EXISTS duracao_min INTEGER NOT NULL DEFAULT 10;
ALTER TABLE public.licoes ADD COLUMN IF NOT EXISTS linguagem TEXT;
ALTER TABLE public.licoes ADD COLUMN IF NOT EXISTS starter_code TEXT;
ALTER TABLE public.licoes ADD COLUMN IF NOT EXISTS solucao_codigo TEXT;
ALTER TABLE public.licoes ADD COLUMN IF NOT EXISTS saida_esperada TEXT;
CREATE INDEX IF NOT EXISTS idx_licoes_modulo ON public.licoes(modulo_id);

-- ---------- EXERCÍCIOS ----------
CREATE TABLE IF NOT EXISTS public.exercicios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  licao_id UUID NOT NULL REFERENCES public.licoes(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  tipo TEXT NOT NULL DEFAULT 'codigo' CHECK (tipo IN ('quiz','codigo','completar','simulacao','lab_guiado','projeto')),
  enunciado TEXT NOT NULL,
  linguagem TEXT NOT NULL DEFAULT 'python',
  starter_code TEXT,
  solucao_codigo TEXT,
  casos_teste JSONB NOT NULL DEFAULT '[]'::jsonb,
  xp_recompensa INTEGER NOT NULL DEFAULT 10,
  ordem INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.exercicios TO authenticated, anon;
GRANT ALL ON public.exercicios TO service_role;
ALTER TABLE public.exercicios ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Exercícios são públicos" ON public.exercicios;
CREATE POLICY "Exercícios são públicos" ON public.exercicios FOR SELECT USING (true);

-- ---------- SUBMISSÕES ----------
CREATE TABLE IF NOT EXISTS public.submissoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercicio_id UUID REFERENCES public.exercicios(id) ON DELETE CASCADE,
  licao_id UUID REFERENCES public.licoes(id) ON DELETE CASCADE,
  linguagem TEXT NOT NULL DEFAULT 'python',
  codigo TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'executado' CHECK (status IN ('executado','passou','falhou','erro')),
  casos_aprovados INTEGER NOT NULL DEFAULT 0,
  total_casos INTEGER NOT NULL DEFAULT 0,
  saida TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_submissoes_user ON public.submissoes(user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.submissoes TO authenticated;
GRANT ALL ON public.submissoes TO service_role;
ALTER TABLE public.submissoes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Usuário vê suas submissões" ON public.submissoes;
CREATE POLICY "Usuário vê suas submissões" ON public.submissoes FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Usuário cria suas submissões" ON public.submissoes;
CREATE POLICY "Usuário cria suas submissões" ON public.submissoes FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Usuário edita suas submissões" ON public.submissoes;
CREATE POLICY "Usuário edita suas submissões" ON public.submissoes FOR UPDATE USING (auth.uid() = user_id);

-- ---------- PROGRESSO POR LIÇÃO ----------
CREATE TABLE IF NOT EXISTS public.progresso_licao (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  licao_id UUID NOT NULL REFERENCES public.licoes(id) ON DELETE CASCADE,
  tentativas INTEGER NOT NULL DEFAULT 0,
  concluida_em TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, licao_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.progresso_licao TO authenticated;
GRANT ALL ON public.progresso_licao TO service_role;
ALTER TABLE public.progresso_licao ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Usuário vê seu progresso" ON public.progresso_licao;
CREATE POLICY "Usuário vê seu progresso" ON public.progresso_licao FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Usuário cria seu progresso" ON public.progresso_licao;
CREATE POLICY "Usuário cria seu progresso" ON public.progresso_licao FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Usuário edita seu progresso" ON public.progresso_licao;
CREATE POLICY "Usuário edita seu progresso" ON public.progresso_licao FOR UPDATE USING (auth.uid() = user_id);

-- =========================================
-- SEED: Trilha Fundamentos & Lógica — Módulo 1
-- =========================================
INSERT INTO public.trilhas (slug, titulo, descricao, cor, icone, ordem) VALUES
('fundamentos', 'Fundamentos & Lógica', 'Raciocínio lógico, algoritmos e estruturas — a base de qualquer linguagem.', '#38bdf8', 'Brain', 0)
ON CONFLICT (slug) DO NOTHING; -- trilhas já podem existir no banco remoto (conteúdo criado via Lovable)

INSERT INTO public.modulos (trilha_id, slug, titulo, descricao, ordem)
SELECT t.id, 'primeiros-passos', 'Primeiros passos', 'Algoritmo, variáveis, operadores, decisões, laços e funções — em Python.', 1
FROM public.trilhas t WHERE t.slug = 'fundamentos'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 1) O que é um algoritmo?
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, saida_esperada)
SELECT t.id, m.id, 'o-que-e-algoritmo', 'O que é um algoritmo?', 'teoria',
$$<h3>Um algoritmo é uma receita</h3><p>Um <strong>algoritmo</strong> é uma sequência finita de passos para resolver um problema. Pense na receita de um bolo: ela lista o que fazer, em que ordem, e termina quando o objetivo é alcançado.</p><h3>As três propriedades</h3><ul><li><strong>Sequência:</strong> os passos acontecem um depois do outro.</li><li><strong>Decisão:</strong> em pontos do caminho, dá para escolher um rumo diferente (por exemplo, "se o forno já está quente...").</li><li><strong>Repetição:</strong> alguns passos podem se repetir até atingir o objetivo (mexer até a massa ficar lisa).</li></ul><h3>Do português para o código</h3><p>Em código, cada passo vira uma <strong>comando</strong>. Executar um algoritmo é o computador seguindo a receita sem pular etapas. Nesta missão, traduza os passos da receita em linhas de <code>print()</code>.</p><pre><code>print("misturar")\nprint("assar")\nprint("servir")</code></pre>$$,
'{"pergunta":"Uma receita de bolo é um exemplo de:","opcoes":["Variável","Algoritmo","Compilador","Objeto"],"resposta":1,"explicacao":"Algoritmo é uma sequência finita de passos para resolver um problema — como uma receita."}'::jsonb,
10, 9, false, 'Entender o conceito de algoritmo e traduzir passos para código', 8, 'python',
$$# Imprima os passos do bolo, um por linha:\n# misturar, assar, servir\n$$,
$$print("misturar")\nprint("assar")\nprint("servir")$$,
$$misturar\nassar\nservir$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'primeiros-passos'
WHERE t.slug = 'fundamentos'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 2) Variáveis e tipos
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, saida_esperada)
SELECT t.id, m.id, 'variaveis-e-tipos', 'Variáveis e tipos de dados', 'teoria',
$$<h3>Variável é uma etiqueta com um valor</h3><p>Uma variável guarda um valor para usarmos mais tarde. Em Python, basta escrever <code>nome_da_variavel = valor</code> — o interpretador descobre o tipo sozinho.</p><h3>Os tipos mais comuns</h3><ul><li><strong>Texto:</strong> <code>"Ana"</code> (entre aspas)</li><li><strong>Inteiro:</strong> <code>25</code></li><li><strong>Decimal:</strong> <code>1.75</code></li><li><strong>Booleano:</strong> <code>True</code> ou <code>False</code></li></ul><h3>Armadilha clássica</h3><p>Esquecer as aspas no texto faz o Python procurar uma variável com aquele nome — e quebrar. <code>print(Ana)</code> dá erro; <code>print("Ana")</code> funciona.</p><pre><code>idade = 25\nnome = "Ana"\nprint(idade)\nprint(nome)</code></pre>$$,
'{"pergunta":"Qual declaração está correta em Python?","opcoes":["var idade = 25","int idade = 25;","idade = 25","let idade = 25"],"resposta":2,"explicacao":"Python não usa var/let/int: basta nome = valor."}'::jsonb,
15, 10, false, 'Declarar variáveis e identificar os tipos básicos', 10, 'python',
$$# Declare idade = 25 e nome = "Ana", depois imprima os dois\n$$,
$$idade = 25\nnome = "Ana"\nprint(idade)\nprint(nome)$$,
$$25\nAna$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'primeiros-passos'
WHERE t.slug = 'fundamentos'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 3) Operadores e booleanos
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, saida_esperada)
SELECT t.id, m.id, 'operadores-e-booleanos', 'Operadores e booleanos', 'teoria',
$$<h3>Comparar valores gera True ou False</h3><p>Operadores de comparação (<code>==</code>, <code>!=</code>, <code>&gt;</code>, <code>&lt;</code>, <code>&gt;=</code>, <code>&lt;=</code>) produzem um <strong>booleano</strong>: só existem duas respostas possíveis, <code>True</code> e <code>False</code>.</p><h3>Combinando condições</h3><ul><li><code>and</code> — as duas precisam ser verdade</li><li><code>or</code> — pelo menos uma precisa ser verdade</li><li><code>not</code> — inverte o valor</li></ul><pre><code>print(18 &gt;= 18)   # True\nprint(10 == 18)   # False</code></pre><p>Cuidado: <code>=</code> atribui valor; <code>==</code> compara. Confundir os dois é um dos erros mais comuns de quem começa.</p>$$,
'{"pergunta":"Quantos valores possíveis tem um booleano?","opcoes":["1","2","10","Infinitos"],"resposta":1,"explicacao":"Booleano só pode ser True ou False."}'::jsonb,
15, 11, false, 'Comparar valores e raciocinar com booleanos', 10, 'python',
$$# Imprima o resultado de 18 >= 18 e, numa segunda linha, de 10 == 18\n$$,
$$print(18 >= 18)\nprint(10 == 18)$$,
$$True\nFalse$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'primeiros-passos'
WHERE t.slug = 'fundamentos'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 4) Condições (if/else)
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, saida_esperada)
SELECT t.id, m.id, 'condicoes', 'Decisões: if e else', 'teoria',
$$<h3>O programa escolhe um caminho</h3><p>Com <code>if</code> (se) e <code>else</code> (senão), o programa executa um bloco ou outro dependendo de uma condição ser verdadeira. É assim que sistemas reais decidem: aprovar ou negar, mostrar ou esconder.</p><pre><code>idade = 20\nif idade &gt;= 18:\n    print("Adulto")\nelse:\n    print("Menor")</code></pre><h3>Indentação manda</h3><p>Em Python, o bloco do <code>if</code> é definido pela <strong>indentação</strong> (espaços no início da linha). Linha sem recuo volta a ser código "normal".</p>$$,
'{"pergunta":"O que encerra a linha do if em Python?","opcoes":[";","{",":","-&gt;"],"resposta":2,"explicacao":"Em Python, a linha do if termina com dois-pontos."}'::jsonb,
20, 12, false, 'Tomar decisões com if/else', 12, 'python',
$$idade = 20\n# Se idade >= 18 imprima "Adulto", senão "Menor"\n$$,
$$idade = 20\nif idade >= 18:\n    print("Adulto")\nelse:\n    print("Menor")$$,
$$Adulto$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'primeiros-passos'
WHERE t.slug = 'fundamentos'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 5) Laços (for)
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, saida_esperada)
SELECT t.id, m.id, 'lacos', 'Repetição: o laço for', 'teoria',
$$<h3>Para que escrever a mesma coisa várias vezes?</h3><p>Um laço <code>for</code> repete um bloco para cada item de uma sequência. Com <code>range(5)</code>, por exemplo, ele gera os números de 0 a 4.</p><pre><code>for i in range(5):\n    print(i)</code></pre><h3>Saída</h3><pre><code>0\n1\n2\n3\n4</code></pre><p>Repare: <code>range(5)</code> vai de 0 a 4 — o limite final <strong>nunca</strong> é incluído. Esse detalhe pega muita gente no começo.</p>$$,
'{"pergunta":"Quantas vezes o bloco roda com range(5)?","opcoes":["4","5","6","Infinitas"],"resposta":1,"explicacao":"range(5) gera 0,1,2,3,4 — cinco repetições; o limite final é excluído."}'::jsonb,
20, 13, false, 'Repetir ações com for/range', 12, 'python',
$$# Use um for com range(5) para imprimir 0, 1, 2, 3, 4 (um por linha)\n$$,
$$for i in range(5):\n    print(i)$$,
$$0\n1\n2\n3\n4$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'primeiros-passos'
WHERE t.slug = 'fundamentos'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 6) Funções
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, saida_esperada)
SELECT t.id, m.id, 'funcoes', 'Funções: agrupar e reutilizar', 'teoria',
$$<h3>Uma receita dentro do programa</h3><p>Uma <strong>função</strong> agrupa passos com um nome. Depois de criada, você chama a função quantas vezes quiser, passando valores diferentes (os <strong>parâmetros</strong>).</p><pre><code>def soma(a, b):\n    return a + b\n\nprint(soma(3, 4))  # 7</code></pre><h3>return vs print</h3><p><code>return</code> entrega o valor de volta para quem chamou; <code>print</code> só mostra na tela. Funções que calculam algo devem usar <code>return</code> — assim o resultado pode ser reaproveitado.</p>$$,
'{"pergunta":"Qual é o papel do return em uma função?","opcoes":["Imprimir na tela","Entregar o resultado de volta","Apagar a variável","Repetir a função"],"resposta":1,"explicacao":"return entrega o valor calculado para quem chamou a função."}'::jsonb,
20, 14, false, 'Criar e chamar funções com parâmetros e retorno', 12, 'python',
$$def soma(a, b):\n    # retorne a soma de a e b\n\n# imprima soma(3, 4)\n$$,
$$def soma(a, b):\n    return a + b\n\nprint(soma(3, 4))$$,
$$7$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'primeiros-passos'
WHERE t.slug = 'fundamentos'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- ---------- Exercícios de código (um por lição) ----------
INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Receita em código', 'codigo', 'Imprima os três passos do bolo: misturar, assar e servir — um por linha.', 'python',
$$# Imprima os passos, um por linha\n$$, $$print("misturar")\nprint("assar")\nprint("servir")$$,
'[{"esperado":"misturar\nassar\nservir"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'fundamentos' AND l.slug = 'o-que-e-algoritmo'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Receita em código');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Sua primeira variável', 'codigo', 'Declare idade = 25 e nome = "Ana" e imprima os dois valores, um por linha.', 'python',
$$# Declare idade e nome e imprima os dois\n$$, $$idade = 25\nnome = "Ana"\nprint(idade)\nprint(nome)$$,
'[{"esperado":"25\nAna"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'fundamentos' AND l.slug = 'variaveis-e-tipos'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Sua primeira variável');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Verdade ou falso?', 'codigo', 'Imprima o resultado de 18 >= 18 e depois o resultado de 10 == 18.', 'python',
$$# Imprima as duas comparações\n$$, $$print(18 >= 18)\nprint(10 == 18)$$,
'[{"esperado":"True\nFalse"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'fundamentos' AND l.slug = 'operadores-e-booleanos'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Verdade ou falso?');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Maior de idade?', 'codigo', 'Com idade = 20, imprima "Adulto" se for maior ou igual a 18; senão imprima "Menor".', 'python',
$$idade = 20\n# Decida e imprima\n$$, $$idade = 20\nif idade >= 18:\n    print("Adulto")\nelse:\n    print("Menor")$$,
'[{"esperado":"Adulto"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'fundamentos' AND l.slug = 'condicoes'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Maior de idade?');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Contando até 4', 'codigo', 'Use um laço for com range para imprimir os números de 0 a 4, um por linha.', 'python',
$$# Repita de 0 a 4\n$$, $$for i in range(5):\n    print(i)$$,
'[{"esperado":"0\n1\n2\n3\n4"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'fundamentos' AND l.slug = 'lacos'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Contando até 4');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Sua primeira função', 'codigo', 'Crie a função soma(a, b) que retorna a soma, e imprima soma(3, 4).', 'python',
$$def soma(a, b):\n    # retorne a soma\n\n# imprima soma(3, 4)\n$$, $$def soma(a, b):\n    return a + b\n\nprint(soma(3, 4))$$,
'[{"esperado":"7"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'fundamentos' AND l.slug = 'funcoes'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Sua primeira função');

-- ---------- Upgrade das lições já existentes no banco remoto ----------
-- (só preenche onde starter_code ainda está nulo; não sobrescreve conteúdo)
UPDATE public.licoes l SET
  linguagem = 'python',
  starter_code = $$# Declare idade = 25 e nome = "Ana", depois imprima os dois\n$$,
  solucao_codigo = $$idade = 25\nnome = "Ana"\nprint(idade)\nprint(nome)$$,
  saida_esperada = $$25\nAna$$
FROM public.trilhas t
WHERE t.id = l.trilha_id AND t.slug = 'fundamentos' AND l.slug = 'variaveis-e-tipos' AND l.starter_code IS NULL;

UPDATE public.licoes l SET
  linguagem = 'python',
  starter_code = $$def soma(a, b):\n    # retorne a soma de a e b\n\n# imprima soma(3, 4)\n$$,
  solucao_codigo = $$def soma(a, b):\n    return a + b\n\nprint(soma(3, 4))$$,
  saida_esperada = $$7$$
FROM public.trilhas t
WHERE t.id = l.trilha_id AND t.slug = 'fundamentos' AND l.slug = 'funcoes' AND l.starter_code IS NULL;
