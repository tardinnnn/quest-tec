-- =========================================
-- ONDA 2: trilha HTML, CSS & JavaScript (Bloco 2 — Front-End)
-- Requer a migration da Onda 1 (modulos/exercicios).
-- =========================================

ALTER TABLE public.licoes ADD COLUMN IF NOT EXISTS expected_contains TEXT;

INSERT INTO public.trilhas (slug, titulo, descricao, cor, icone, ordem) VALUES
('frontend', 'HTML, CSS & JavaScript', 'Estrutura, estilo e comportamento web — da primeira tag ao layout responsivo.', '#22c55e', 'Braces', 20)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.modulos (trilha_id, slug, titulo, descricao, ordem)
SELECT t.id, 'bases-web', 'Bases da web', 'HTML semântico, CSS essencial, JavaScript no navegador e responsividade.', 1
FROM public.trilhas t WHERE t.slug = 'frontend'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 1) HTML: estrutura da página
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, expected_contains)
SELECT t.id, m.id, 'html-estrutura', 'HTML: estrutura da página', 'teoria',
$$<h3>HTML é o esqueleto da página</h3><p>HTML (<em>HyperText Markup Language</em>) marca o conteúdo com <strong>tags</strong>. Nada de "programar" aqui: você descreve o que cada trecho é — título, parágrafo, link, imagem.</p><h3>Tags semânticas importam</h3><ul><li><code>&lt;header&gt;</code> — cabeçalho da página ou de uma seção</li><li><code>&lt;main&gt;</code> — o conteúdo principal (um só por página)</li><li><code>&lt;footer&gt;</code> — rodapé</li><li><code>&lt;nav&gt;</code> — navegação</li></ul><p>Usar tags semânticas ajuda leitores de tela, mecanismos de busca e quem lê seu código depois. Evite montar tudo com <code>&lt;div&gt;</code> genéricas.</p><h3>Hierarquia de títulos</h3><p><code>&lt;h1&gt;</code> até <code>&lt;h6&gt;</code> formam uma hierarquia: um único <code>h1</code> por página, depois h2, h3... como os capítulos de um livro.</p><pre><code>&lt;header&gt;&lt;h1&gt;Minha página&lt;/h1&gt;&lt;/header&gt;\n&lt;main&gt;&lt;p&gt;Conteúdo principal&lt;/p&gt;&lt;/main&gt;</code></pre>$$,
'{"pergunta":"Qual tag representa o conteúdo principal da página?","opcoes":["<div>","<main>","<header>","<section>"],"resposta":1,"explicacao":"A tag <main> marca o conteúdo principal — deve haver uma só por página."}'::jsonb,
15, 1, false, 'Montar a estrutura semântica básica de uma página', 12, 'html',
$$<!doctype html>\n<html lang="pt-BR">\n<body>\n  <!-- monte: <header> com <h1>, e <main> com um <p> -->\n</body>\n</html>\n$$,
$$<!doctype html>\n<html lang="pt-BR">\n<body>\n  <header>\n    <h1>Minha página</h1>\n  </header>\n  <main>\n    <p>Conteúdo principal</p>\n  </main>\n</body>\n</html>$$,
'<header>'
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'bases-web'
WHERE t.slug = 'frontend'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 2) CSS: estilo e layout básico
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, expected_contains)
SELECT t.id, m.id, 'css-estilo', 'CSS: estilo e layout básico', 'teoria',
$$<h3>CSS é a roupa da página</h3><p>O CSS (<em>Cascading Style Sheets</em>) controla cores, tamanhos, espaçamentos e layout. Uma regra tem um <strong>seletor</strong> e um <strong>bloco de declarações</strong>:</p><pre><code>h1 { color: blue; }</code></pre><h3>Seletores que você vai usar o tempo todo</h3><ul><li><code>h1</code> — por tag</li><li><code>.destaque</code> — por classe (o ponto é obrigatório)</li><li><code>#titulo</code> — por id (um único elemento)</li></ul><h3>Box model: tudo é uma caixa</h3><p>Cada elemento tem <strong>conteúdo</strong>, <strong>padding</strong> (respiro interno), <strong>border</strong> e <strong>margin</strong> (espaço para fora). Quando um layout "estoura", geralmente é o box model pedindo ajuda.</p><h3>Flexbox em 30 segundos</h3><p>Com <code>display: flex</code> no pai, os filhos se alinham em linha ou coluna e distribuem o espaço com <code>justify-content</code> (eixo principal) e <code>align-items</code> (eixo cruzado).</p>$$,
'{"pergunta":"Qual seletor atinge elementos com class=\"destaque\"?","opcoes":["#destaque","destaque",".destaque","*destaque"],"resposta":2,"explicacao":"Classes usam ponto: .destaque. O # inteiro é para id."}'::jsonb,
15, 2, false, 'Aplicar regras CSS com seletores e entender o box model', 14, 'html',
$$<!doctype html>\n<html lang="pt-BR">\n<head>\n<style>\n  /* estilize o h1 com color: e a classe .destaque com background */\n</style>\n</head>\n<body>\n  <h1>Minha página</h1>\n  <p class="destaque">Texto em destaque</p>\n</body>\n</html>\n$$,
$$<!doctype html>\n<html lang="pt-BR">\n<head>\n<style>\n  h1 { color: blue; }\n  .destaque { background: yellow; }\n</style>\n</head>\n<body>\n  <h1>Minha página</h1>\n  <p class="destaque">Texto em destaque</p>\n</body>\n</html>$$,
'color:'
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'bases-web'
WHERE t.slug = 'frontend'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 3) JavaScript no navegador (DOM)
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, saida_esperada)
SELECT t.id, m.id, 'javascript-na-web', 'JavaScript no navegador: a DOM', 'teoria',
$$<h3>A página vira um objeto programável</h3><p>Quando o navegador monta a página, ele cria a <strong>DOM</strong> (<em>Document Object Model</em>): uma árvore de objetos representando cada tag. O JavaScript acessa essa árvore pelo objeto <code>document</code>.</p><h3>Criar, encontrar, mexer</h3><ul><li><code>document.createElement("p")</code> — cria um elemento novo</li><li><code>document.body.appendChild(el)</code> — coloca na página</li><li><code>document.querySelector("p")</code> — encontra pelo seletor CSS</li><li><code>el.textContent</code> — lê/escreve o texto</li></ul><pre><code>const p = document.createElement("p");\np.textContent = "Olá, DOM!";\ndocument.body.appendChild(p);\nconsole.log(p.textContent); // Olá, DOM!</code></pre><p>É aqui que interatividade nasce: cliques, formulários e animações são, no fundo, mudanças na DOM feitas por JavaScript.</p>$$,
'{"pergunta":"O que a DOM representa?","opcoes":["Um banco de dados","A árvore de objetos da página no navegador","O servidor web","Um arquivo de estilo"],"resposta":1,"explicacao":"A DOM é a representação em objetos da página, acessível via document."}'::jsonb,
20, 3, false, 'Criar e ler elementos da DOM com JavaScript', 14, 'javascript',
$$const p = document.createElement("p");\np.textContent = "Olá, DOM!";\ndocument.body.appendChild(p);\n\n// imprima o texto do parágrafo criado\n$$,
$$const p = document.createElement("p");\np.textContent = "Olá, DOM!";\ndocument.body.appendChild(p);\nconsole.log(p.textContent);$$,
$$Olá, DOM!$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'bases-web'
WHERE t.slug = 'frontend'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 4) Responsividade básica
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, expected_contains)
SELECT t.id, m.id, 'responsivo-basico', 'Design responsivo básico', 'teoria',
$$<h3>A mesma página, qualquer tela</h3><p>Responsividade é adaptar o layout a telas de tamanhos diferentes — do celular de 360px ao monitor wide. Duas peças resolvem a maior parte dos casos:</p><h3>1. A meta viewport</h3><pre><code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code></pre><p>Sem ela, o celular mostra a página "de longe", como um site desktop miniaturizado.</p><h3>2. Media queries</h3><pre><code>@media (max-width: 600px) {\n  h1 { font-size: 20px; }\n}</code></pre><p>A regra dentro de <code>@media</code> só vale quando a condição bate (aqui: tela de até 600px). Combine com unidades relativas (<code>%</code>, <code>rem</code>) em vez de pixels fixos para o layout respirar.</p>$$,
'{"pergunta":"Para que serve a meta viewport?","opcoes":["Acelerar o site","Fazer o navegador respeitar a largura real da tela","Esconder o CSS","Trocar a fonte"],"resposta":1,"explicacao":"A meta viewport faz o mobile renderizar na largura real do aparelho; sem ela, tudo aparece miniaturizado."}'::jsonb,
15, 4, false, 'Tornar uma página legível em telas estreitas com media query', 12, 'html',
$$<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<style>\n  h1 { font-size: 32px; }\n  /* adicione uma regra @media para telas até 600px */\n</style>\n</head>\n<body>\n  <h1>Minha página</h1>\n</body>\n</html>\n$$,
$$<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<style>\n  h1 { font-size: 32px; }\n  @media (max-width: 600px) {\n    h1 { font-size: 20px; }\n  }\n</style>\n</head>\n<body>\n  <h1>Minha página</h1>\n</body>\n</html>$$,
'@media'
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'bases-web'
WHERE t.slug = 'frontend'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- ---------- Exercícios ----------
INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Estrutura semântica', 'codigo', 'Monte um header com h1 e um main com um parágrafo.', 'html',
$$<!doctype html>\n<html lang="pt-BR">\n<body>\n  <!-- monte a estrutura -->\n</body>\n</html>\n$$, $$<!doctype html>\n<html lang="pt-BR">\n<body>\n  <header><h1>Minha página</h1></header>\n  <main><p>Conteúdo principal</p></main>\n</body>\n</html>$$,
'[{"contem":"<header>"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'frontend' AND l.slug = 'html-estrutura'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Estrutura semântica');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Primeiro estilo', 'codigo', 'Pinte o h1 com color: blue e o .destaque com um background.', 'html',
$$<!doctype html>\n<html lang="pt-BR">\n<head>\n<style>\n</style>\n</head>\n<body>\n  <h1>Minha página</h1>\n  <p class="destaque">Texto em destaque</p>\n</body>\n</html>\n$$, $$<!doctype html>\n<html lang="pt-BR">\n<head>\n<style>\n  h1 { color: blue; }\n  .destaque { background: yellow; }\n</style>\n</head>\n<body>\n  <h1>Minha página</h1>\n  <p class="destaque">Texto em destaque</p>\n</body>\n</html>$$,
'[{"contem":"color:"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'frontend' AND l.slug = 'css-estilo'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Primeiro estilo');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Criando um elemento', 'codigo', 'Crie um parágrafo com "Olá, DOM!", adicione à página e imprima o texto dele.', 'javascript',
$$const p = document.createElement("p");\np.textContent = "Olá, DOM!";\ndocument.body.appendChild(p);\n\n// imprima o texto do parágrafo\n$$, $$const p = document.createElement("p");\np.textContent = "Olá, DOM!";\ndocument.body.appendChild(p);\nconsole.log(p.textContent);$$,
'[{"esperado":"Olá, DOM!"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'frontend' AND l.slug = 'javascript-na-web'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Criando um elemento');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Media query', 'codigo', 'Adicione uma @media para telas de até 600px reduzindo o título.', 'html',
$$<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<style>\n  h1 { font-size: 32px; }\n</style>\n</head>\n<body>\n  <h1>Minha página</h1>\n</body>\n</html>\n$$, $$<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<style>\n  h1 { font-size: 32px; }\n  @media (max-width: 600px) { h1 { font-size: 20px; } }\n</style>\n</head>\n<body>\n  <h1>Minha página</h1>\n</body>\n</html>$$,
'[{"contem":"@media"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'frontend' AND l.slug = 'responsivo-basico'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Media query');
