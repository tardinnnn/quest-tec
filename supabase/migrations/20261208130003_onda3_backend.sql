-- =========================================
-- ONDA 3: trilha Back-End & Dados (Bloco 3 — SQL executável, APIs, JWT, arquitetura)
-- Requer as migrations da Onda 1 e 2.
-- =========================================

INSERT INTO public.trilhas (slug, titulo, descricao, cor, icone, ordem) VALUES
('backend-dados', 'Back-End & Dados', 'SQL na prática, APIs REST, autenticação e arquitetura de servidor.', '#f97316', 'Server', 30)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.modulos (trilha_id, slug, titulo, descricao, ordem)
SELECT t.id, 'dados-e-apis', 'Dados e APIs', 'Consultas SQL executáveis, APIs REST, JWT e camadas de arquitetura.', 1
FROM public.trilhas t WHERE t.slug = 'backend-dados'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 1) SQL: primeiros passos
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, saida_esperada)
SELECT t.id, m.id, 'sql-primeiros-passos', 'SQL: seus primeiros SELECTs', 'teoria',
$$<h3>Banco de dados é uma coleção de tabelas</h3><p>Uma <strong>tabela</strong> organiza os dados em linhas e colunas, como uma planilha com regras. Nesta aula usamos a tabela <code>alunos</code> com as colunas <code>id</code>, <code>nome</code> e <code>nota</code> — quatro linhas: Ana (8), Bento (5), Clara (9) e Diego (6).</p><h3>A anatomia de um SELECT</h3><pre><code>SELECT nome, nota\nFROM alunos\nWHERE nota &gt;= 7\nORDER BY nome;</code></pre><ul><li><code>SELECT</code> — quais colunas trazer</li><li><code>FROM</code> — de qual tabela</li><li><code>WHERE</code> — o filtro (só linhas que passam)</li><li><code>ORDER BY</code> — a ordenação do resultado</li></ul><p>SQL lê como inglês de propósito: "selecione o nome da tabela alunos onde a nota for maior ou igual a 7, ordenado pelo nome".</p>$$,
'{"pergunta":"Qual cláusula filtra as linhas retornadas?","opcoes":["FROM","SELECT","WHERE","ORDER BY"],"resposta":2,"explicacao":"O WHERE filtra: só passam as linhas em que a condição é verdadeira."}'::jsonb,
15, 1, false, 'Escrever SELECT com WHERE e ORDER BY', 14, 'sql',
$$-- Selecione o nome dos alunos com nota >= 7, em ordem alfabética\n$$,
$$SELECT nome FROM alunos WHERE nota &gt;= 7 ORDER BY nome;$$,
$$Ana\nClara$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'dados-e-apis'
WHERE t.slug = 'backend-dados'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 2) SQL: agregados
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, saida_esperada)
SELECT t.id, m.id, 'sql-agregados', 'SQL: contando e agrupando', 'teoria',
$$<h3>Funções de agregado resumem linhas</h3><p><code>COUNT(*)</code> conta, <code>SUM</code> soma, <code>AVG</code> tira a média, <code>MIN</code>/<code>MAX</code> acham extremos. Combinadas com <code>WHERE</code>, respondem perguntas como "quantos passaram?".</p><pre><code>SELECT COUNT(*) FROM alunos WHERE nota &gt;= 7;  -- 2</code></pre><h3>GROUP BY: um resumo por grupo</h3><pre><code>SELECT nota, COUNT(*) FROM alunos GROUP BY nota;</code></pre><p>O <code>GROUP BY</code> quebra as linhas em grupos (aqui, uma nota de cada vez) e aplica o agregado dentro de cada grupo. É a base de qualquer relatório e dashboard.</p>$$,
'{"pergunta":"O que o GROUP BY faz?","opcoes":["Ordena o resultado","Agrupa as linhas e aplica o agregado por grupo","Deleta grupos de linhas","Limita a quantidade de linhas"],"resposta":1,"explicacao":"GROUP BY forma grupos; o agregado (COUNT, AVG...) é calculado dentro de cada grupo."}'::jsonb,
15, 2, false, 'Usar COUNT com WHERE e entender GROUP BY', 12, 'sql',
$$-- Conte quantos alunos têm nota &gt;= 7\n$$,
$$SELECT COUNT(*) FROM alunos WHERE nota &gt;= 7;$$,
$$2$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'dados-e-apis'
WHERE t.slug = 'backend-dados'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 3) APIs REST (simulador)
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo)
SELECT t.id, m.id, 'apis-rest-conceitos', 'APIs REST: recursos e verbos', 'teoria',
$$<h3>API é um contrato entre sistemas</h3><p>Uma <strong>API REST</strong> expõe <strong>recursos</strong> (URLs como <code>/produtos</code>) e usa os verbos HTTP como comandos:</p><ul><li><code>GET /produtos</code> — listar (responde 200)</li><li><code>GET /produtos/1</code> — buscar um item (200 ou 404)</li><li><code>POST /produtos</code> — criar, com um corpo JSON (201)</li><li><code>DELETE /produtos/1</code> — remover (204)</li></ul><h3>Código de status é parte do contrato</h3><p>200 OK, 201 Created, 400 requisição inválida, 404 não encontrado, 500 erro do servidor. Um cliente bem-feito lê o status antes de confiar no corpo.</p><h3>JSON é o idioma comum</h3><p>Quase toda API REST troca <strong>JSON</strong>: objetos com pares nome/valor. O simulador abaixo é um Postman em miniatura — monte as requisições e observe status e corpo.</p>$$,
'{"pergunta":"Qual verbo HTTP cria um recurso novo?","opcoes":["GET","POST","DELETE","PUT"],"resposta":1,"explicacao":"POST cria; GET lê, DELETE remove."}'::jsonb,
20, 3, false, 'Ler, criar e buscar recursos pelo contrato REST', 16, 'javascript',
$$// A missão principal desta aula está no simulador de APIs abaixo.\nconsole.log("Simule GET /produtos e depois POST /produtos");\n$$,
$$// (ver simulador) GET /produtos -> 200; POST /produtos -> 201; GET /produtos/1 -> 200$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'dados-e-apis'
WHERE t.slug = 'backend-dados'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 4) JWT
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, saida_esperada)
SELECT t.id, m.id, 'jwt-autenticacao', 'JWT: o crachá digital', 'teoria',
$$<h3>Três partes separadas por pontos</h3><p>Um <strong>JWT</strong> (<em>JSON Web Token</em>) tem formato <code>header.payload.signature</code>:</p><ul><li><strong>Header</strong> — algoritmo usado na assinatura</li><li><strong>Payload</strong> — os dados (ex.: <code>{"nome": "Ana"}</code>), em Base64 URL</li><li><strong>Signature</strong> — assinatura com a chave secreta do servidor</li></ul><h3>Payload não é cofre</h3><p>Qualquer pessoa consegue ler o payload — Base64 não é criptografia. Nunca coloque senha ou dados sensíveis nele. A segurança está na <strong>assinatura</strong>: sem a chave, ninguém forja um token válido.</p><h3>Como o login funciona</h3><p>Você envia suas credenciais uma vez; o servidor devolve um JWT com <code>exp</code> (validade). Nas próximas requisições, vai o header <code>Authorization: Bearer &lt;token&gt;</code>. OAuth2 é o protocolo que organiza esse fluxo entre serviços.</p>$$,
'{"pergunta":"Por que não guardar a senha no payload do JWT?","opcoes":["O payload fica grande demais","Qualquer pessoa pode ler o payload (Base64 não é sigilo)","O payload expira rápido","Assinatura quebra com senhas longas"],"resposta":1,"explicacao":"Payload é só Base64: legível por qualquer um. Sigilo viria da assinatura, não do payload."}'::jsonb,
20, 4, false, 'Decodificar um JWT e entender header/payload/assinatura', 14, 'javascript',
$$const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub21lIjoiQW5hIn0.assinatura";\n// pegue a parte do payload (a do meio), decodifique e imprima o nome\n$$,
$$const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub21lIjoiQW5hIn0.assinatura";\nconst payload = JSON.parse(atob(token.split(".")[1]));\nconsole.log(payload.nome);$$,
$$Ana$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'dados-e-apis'
WHERE t.slug = 'backend-dados'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 5) Camadas e Clean Architecture
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code)
SELECT t.id, m.id, 'camadas-e-clean-arch', 'Camadas e Clean Architecture', 'teoria',
$$<h3>Cada camada tem um trabalho</h3><ul><li><strong>Apresentação</strong> — recebe a requisição (HTTP, tela) e devolve a resposta</li><li><strong>Aplicação</strong> — orquestra o caso de uso (ex.: "finalizar pedido")</li><li><strong>Domínio</strong> — as regras de negócio puras, sem banco nem framework</li><li><strong>Infraestrutura</strong> — banco de dados, APIs externas, filas</li></ul><h3>A regra de ouro</h3><p>As dependências apontam <strong>para dentro</strong>: o domínio não conhece o banco; o banco é que implementa o que o domínio pede. Trocar o PostgreSQL por MongoDB vira detalhe de infraestrutura, não cirurgia no coração do sistema.</p><h3>Clean Code no dia a dia</h3><p>Nomes que dizem o que fazem, funções pequenas com um só trabalho e nada de código comentado velho: o código se lê como um texto bem escrito. Padrões como <em>Factory</em> e <em>Strategy</em> são ferramentas para casos concretos — não decoração.</p>$$,
'{"pergunta":"Onde moram as regras de negócio puras, na Clean Architecture?","opcoes":["Na infraestrutura","Na apresentação (HTTP)","No domínio","No banco de dados"],"resposta":2,"explicacao":"O domínio é o centro: regras puras, sem conhecer banco ou HTTP."}'::jsonb,
15, 5, false, 'Entender camadas, regra de dependência e Clean Code', 12, NULL,
$$#/Android: nada para executar aqui — reflita e responda o quiz\nprint("Camadas: apresentação -> aplicação -> domínio; infraestrutura implementa o que o domínio pede")\n$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'dados-e-apis'
WHERE t.slug = 'backend-dados'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- ---------- Exercícios ----------
INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Quem passou?', 'codigo', 'Selecione o nome dos alunos com nota &gt;= 7, em ordem alfabética.', 'sql',
$$-- Selecione os nomes aprovados\n$$, $$SELECT nome FROM alunos WHERE nota &gt;= 7 ORDER BY nome;$$,
'[{"esperado":"Ana\nClara"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'backend-dados' AND l.slug = 'sql-primeiros-passos'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Quem passou?');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Quantos passaram?', 'codigo', 'Conte quantos alunos têm nota &gt;= 7 usando COUNT(*).', 'sql',
$$-- Conte os aprovados\n$$, $$SELECT COUNT(*) FROM alunos WHERE nota &gt;= 7;$$,
'[{"esperado":"2"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'backend-dados' AND l.slug = 'sql-agregados'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Quantos passaram?');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Ciclo REST completo', 'simulacao', 'No simulador: liste /produtos (GET), crie um item (POST 201) e busque um item (GET /produtos/:id).', 'javascript',
$$// ver simulador abaixo\n$$, $$// GET /produtos; POST /produtos; GET /produtos/1$$,
'[]'::jsonb, 15, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'backend-dados' AND l.slug = 'apis-rest-conceitos'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Ciclo REST completo');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Decodifique o token', 'codigo', 'Pegue o payload do JWT, decodifique de Base64 e imprima o campo nome.', 'javascript',
$$const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub21lIjoiQW5hIn0.assinatura";\n// decodifique e imprima o nome\n$$, $$const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub21lIjoiQW5hIn0.assinatura";\nconst payload = JSON.parse(atob(token.split(".")[1]));\nconsole.log(payload.nome);$$,
'[{"esperado":"Ana"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'backend-dados' AND l.slug = 'jwt-autenticacao'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Decodifique o token');
