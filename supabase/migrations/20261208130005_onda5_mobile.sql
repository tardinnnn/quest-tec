-- =========================================
-- ONDA 5: trilha Mobile, UX/UI & Produto (Bloco 5 + tópicos de produto)
-- Requer as migrations anteriores.
-- =========================================

INSERT INTO public.trilhas (slug, titulo, descricao, cor, icone, ordem) VALUES
('mobile-ux', 'Mobile, UX/UI & Produto', 'Design thinking, Figma, Design Systems, PWA, offline e as arquiteturas mobile.', '#ec4899', 'Sparkles', 50)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.modulos (trilha_id, slug, titulo, descricao, ordem)
SELECT t.id, 'produto-e-mobile', 'Produto e mobile', 'Do entendimento do usuário ao app instalável que funciona offline.', 1
FROM public.trilhas t WHERE t.slug = 'mobile-ux'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 1) Design Thinking
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo)
SELECT t.id, m.id, 'design-thinking-inovacao', 'Design Thinking e inovação', 'teoria',
$$<h3>Comece pelo problema, não pela solução</h3><p>Design Thinking é um processo centrado no usuário em 5 etapas:</p><ol><li><strong>Empatia</strong> — entender quem usa e por quê (entrevistas, observação)</li><li><strong>Definição</strong> — formular o problema em uma frase afiada</li><li><strong>Ideação</strong> — gerar muitas ideias, sem julgar ainda</li><li><strong>Protótipo</strong> — tirar a ideia do papel, o mais simples possível</li><li><strong>Teste</strong> — colocar na frente de usuários reais e aprender</li></ol><h3>Gestão da inovação</h3><p>Inovar em equipe exige processo: ideias viram hipóteses, hipóteses viram experimentos pequenos com métrica de sucesso definida <em>antes</em> de gastar. Erro barato e rápido vale mais que plano perfeito e lento.</p>$$,
'{"pergunta":"Qual é o objetivo da etapa de protótipo no Design Thinking?","opcoes":["Impressionar stakeholders","Aprender rápido sobre a ideia com algo testável","Finalizar o produto","Contratar a equipe"],"resposta":1,"explicacao":"Protótipo existe para aprender: o mais simples que permita testar a hipótese."}'::jsonb,
10, 1, false, 'Aplicar as 5 etapas do Design Thinking', 12, 'javascript',
$$console.log("Empatia → definição → ideação → protótipo → teste");\n$$,
$$console.log("Empatia → definição → ideação → protótipo → teste");$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'produto-e-mobile'
WHERE t.slug = 'mobile-ux'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 2) Figma → assets (lab)
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo)
SELECT t.id, m.id, 'figma-a-assets', 'Figma: do protótipo ao código', 'teoria',
$$<h3>Protótipo não é enfeite: é especificação</h3><p>Saber <strong>interpretar um frame do Figma</strong> é habilidade obrigatória de quem desenvolve front-end. De cada tela você extrai:</p><ul><li><strong>Textos e hierarquia</strong> — tamanhos, pesos, cores do texto</li><li><strong>Tokens</strong> — cores da marca, espaçamentos, raios de borda</li><li><strong>Componentes</strong> — o que é botão, card, input (e seus estados)</li><li><strong>Assets</strong> — imagens e ícones exportáveis</li></ul><h3>Inspecione antes de codar</h3><p>No Figma, selecionar um elemento mostra medidas exatas (padding, gap, tamanho). Anote os valores e só então escreva CSS — adivinhar de olho é como nascem os pixels tortos.</p><p>No lab abaixo, identifique título, card e CTA de um protótipo e extraia a especificação.</p>$$,
'{"pergunta":"De onde vêm os valores exatos de espaçamento de um elemento no Figma?","opcoes":["Do palpite do dev","Da inspeção/seleção do elemento no Figma","Do CSS do site de referência","Da sorte"],"resposta":1,"explicacao":"Selecionar o elemento no Figma revela medidas exatas de padding, gap e tamanho."}'::jsonb,
20, 2, false, 'Ler um protótipo e extrair tokens e componentes', 16, 'javascript',
$$// A missão principal desta aula está no lab de protótipo abaixo.\nconsole.log("Clique no título, no card e no CTA para extrair a especificação");\n$$,
$$// ver lab: título + card + CTA identificados → especificação extraída$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'produto-e-mobile'
WHERE t.slug = 'mobile-ux'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 3) Design Systems (playground)
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo)
SELECT t.id, m.id, 'design-systems', 'Design Systems: consistência reutilizável', 'teoria',
$$<h3>Design System é biblioteca, não só paleta de cores</h3><p>Um Design System reúne <strong>tokens</strong> (cores, fontes, espaçamentos) e <strong>componentes</strong> prontos (botão, input, card) com regras de uso. Em vez de cada tela inventar um botão, todas importam <em>o mesmo</em> Button — com variantes primary, secondary, danger.</p><h3>Por que isso importa</h3><ul><li>Consistência visual em todo o produto</li><li>Velocidade: montar telas vira encaixe de peças</li><li>Um ajuste no componente vale para o app inteiro</li></ul><p>Bootstrap e Material UI são bibliotecas prontas; um DS próprio nasce quando o produto precisa da <em>sua</em> linguagem visual. No playground abaixo, escolha a variante certa para cada situação.</p>$$,
'{"pergunta":"Qual é o maior benefício de um Design System próprio?","opcoes":["Evitar escrever CSS","Consistência e velocidade reaproveitando componentes","Deixar o site mais pesado","Dispensar designers"],"resposta":1,"explicacao":"Componentes reutilizáveis documentados: consistência visual + velocidade de desenvolvimento."}'::jsonb,
20, 3, false, 'Escolher variantes de componente com critério', 14, 'javascript',
$$// A missão principal desta aula está no playground abaixo.\nconsole.log("Escolha a variante certa para cada cenário");\n$$,
$$// ver playground: salvar=primário, cancelar=secundário, excluir=destrutivo$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'produto-e-mobile'
WHERE t.slug = 'mobile-ux'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 4) Estado global + dados em cache
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, saida_esperada)
SELECT t.id, m.id, 'estado-global-app', 'Estado global e cache de dados', 'teoria',
$$<h3>Estado mora em lugares diferentes</h3><ul><li><strong>Local</strong> — dentro do componente (um campo de busca)</li><li><strong>Global</strong> — carrinho, usuário logado (Redux Toolkit, Zustand, Signals)</li><li><strong>Servidor/cache</strong> — dados que vêm da API e ficam em cache (TanStack Query)</li></ul><h3>Reducer: estado novo a partir de ações</h3><pre><code>function reducer(estado, acao) {\n  if (acao === "inc") return estado + 1;\n  return estado;\n}</code></pre><p>A ideia é a mesma em Redux e Zustand: <strong>nunca mutate o estado; produza o próximo</strong> a partir de uma ação. Previsibilidade de presente: saber exatamente quando e por quê o estado mudou.</p><h3>TanStack Query: o estado do servidor, resolvido</h3><p>Dados de API têm vida própria (carrega, fica velho, precisa revalidar). TanStack Query cuida de cache, loading, erro e revalidação — você só declara o que precisa. BaaS como Supabase/Firebase encurta o caminho: banco, auth e realtime prontos, sem montar servidor do zero.</p>$$,
'{"pergunta":"Qual biblioteca resolve cache e revalidação de dados de API no React?","opcoes":["Redux Toolkit","TanStack Query","Bootstrap","Docker"],"resposta":1,"explicacao":"TanStack Query é especializada em estado do servidor: cache, loading, erro e revalidação."}'::jsonb,
20, 4, false, 'Modelar estado com reducer e cachear dados de API', 16, 'javascript',
$$let estado = 0;\nfunction reducer(estado, acao) {\n  // se a acao for "inc", retorne estado + 1; senao retorne o estado atual\n}\n\nestado = reducer(estado, "inc");\nestado = reducer(estado, "inc");\nconsole.log(estado);\n$$,
$$let estado = 0;\nfunction reducer(estado, acao) {\n  if (acao === "inc") return estado + 1;\n  return estado;\n}\nestado = reducer(estado, "inc");\nestado = reducer(estado, "inc");\nconsole.log(estado);$$,
$$2$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'produto-e-mobile'
WHERE t.slug = 'mobile-ux'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 5) PWA instalável
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, saida_esperada)
SELECT t.id, m.id, 'pwa-instalavel', 'PWA: o site que vira app', 'teoria',
$$<h3>Progressive Web App em três peças</h3><ol><li><strong>Manifest</strong> (<code>manifest.webmanifest</code>) — nome, ícone e <code>display: "standalone"</code>: é o que faz o navegador oferecer "instalar"</li><li><strong>Service Worker</strong> — um script que intercepta requisições e viabiliza cache/offline</li><li><strong>HTTPS</strong> — obrigatório para os dois acima</li></ol><pre><code>{\n  "name": "NerdQuest",\n  "display": "standalone",\n  "start_url": "/"\n}</code></pre><p>Instalado, o PWA abre sem barra do navegador, em tela cheia, como um app — com <em>uma</em> base de código web. Este próprio site já tem manifest: no exercício você adiciona o `display: "standalone"`.</p>$$,
'{"pergunta":"O que o campo display: \"standalone\" controla?","opcoes":["A cor do tema","Se o app abre em tela cheia, sem barra do navegador","O tamanho da fonte","A velocidade da rede"],"resposta":1,"explicacao":"Standalone = experiência de app instalado, sem chrome do navegador."}'::jsonb,
15, 5, false, 'Completar um manifest de PWA instalável', 12, 'javascript',
$$const manifest = { name: "NerdQuest", short_name: "NerdQuest", start_url: "/" };\n\n// adicione display: "standalone" ao manifest e imprima manifest.display\n$$,
$$const manifest = { name: "NerdQuest", short_name: "NerdQuest", start_url: "/", display: "standalone" };\nconsole.log(manifest.display);$$,
$$standalone$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'produto-e-mobile'
WHERE t.slug = 'mobile-ux'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 6) Offline-first
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, saida_esperada)
SELECT t.id, m.id, 'offline-first', 'Offline-first: funciona sem rede', 'teoria',
$$<h3>Offline não é exceção, é cenário</h3><p>Apps offline-first guardam os dados <strong>localmente primeiro</strong> (SQLite local, WatermelonDB, cache do service worker) e sincronizam quando a rede volta. O usuário nunca vê uma tela de erro por falta de sinal.</p><h3>O padrão cache-then-network</h3><ol><li>Mostre o que está no cache local, na hora</li><li>Busque na rede em segundo plano</li><li>Atualize a tela quando chegar</li></ol><p>Conflitos de edição simultânea exigem estratégia (último vence, ou fila de operações) — decisão de produto tanto quanto de código. No exercício, leia do cache com fallback.</p>$$,
'{"pergunta":"Qual é a regra de ouro do offline-first?","opcoes":["Bloquear o app sem internet","Salvar local primeiro e sincronizar depois","Ignorar erros de rede","Usar só memória RAM"],"resposta":1,"explicacao":"Local primeiro, rede depois: o app continua útil sem sinal."}'::jsonb,
15, 6, false, 'Ler dados do cache local com fallback', 12, 'javascript',
$$const cacheLocal = { perfil: "dados-do-perfil" };\n\n// imprima o perfil vindo do cache, ou "sem-rede" se nao existir\n$$,
$$const cacheLocal = { perfil: "dados-do-perfil" };\nconsole.log(cacheLocal.perfil ?? "sem-rede");$$,
$$dados-do-perfil$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'produto-e-mobile'
WHERE t.slug = 'mobile-ux'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 7) Arquiteturas mobile
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo)
SELECT t.id, m.id, 'mobile-multiplataforma', 'Web, híbrido, cross-platform ou nativo?', 'teoria',
$$<h3>Quatro caminhos para o mesmo bolso</h3><ul><li><strong>Web/PWA</strong> — uma base web, instalável, sem loja de apps</li><li><strong>Híbrido</strong> — WebView com cara de app (Ionic/Cordova), acesso limitado ao hardware</li><li><strong>Cross-platform</strong> — um código, UI compilada: Flutter e React Native</li><li><strong>Nativo</strong> — Kotlin/Java (Android) e Swift (iOS): máxima performance e acesso ao sistema</li></ul><h3>Como decidir</h3><p>Equipe pequena e orçamento curto → PWA ou cross-platform. Jogo 3D, câmera em tempo real, recursos finos do sistema → nativo. Não existe melhor absoluto: existe o contexto manda. E o MVP mobile é o destino natural: pegue o produto das ondas anteriores e entregue a versão de bolso.</p>$$,
'{"pergunta":"Qual abordagem usa uma base de código só, com UI renderizada próxima à nativa?","opcoes":["Nativo puro","Cross-platform (Flutter/React Native)","Só HTML por e-mail","Híbrido WebView"],"resposta":1,"explicacao":"Cross-platform compila uma codebase para Android e iOS com UI de alta qualidade."}'::jsonb,
15, 7, false, 'Comparar abordagens mobile e escolher pelo contexto', 12, 'javascript',
$$console.log("PWA, híbrido, cross-platform ou nativo: o contexto manda");\n$$,
$$console.log("PWA, híbrido, cross-platform ou nativo: o contexto manda");$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'produto-e-mobile'
WHERE t.slug = 'mobile-ux'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- ---------- Exercícios ----------
INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Leia o protótipo', 'simulacao', 'Identifique título, card e CTA no protótipo e extraia a especificação.', 'javascript',
$$// ver lab abaixo\n$$, $$// título + card + CTA → spec{} $$,
'[]'::jsonb, 15, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'mobile-ux' AND l.slug = 'figma-a-assets'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Leia o protótipo');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Variante certa', 'simulacao', 'Escolha primário, secundário e destrutivo nos 3 cenários do playground.', 'javascript',
$$// ver playground abaixo\n$$, $$// salvar=primário; cancelar=secundário; excluir=destrutivo$$,
'[]'::jsonb, 15, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'mobile-ux' AND l.slug = 'design-systems'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Variante certa');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Complete o reducer', 'codigo', 'Faça o reducer responder à ação "inc" somando 1; aplique duas vezes e imprima o estado.', 'javascript',
$$let estado = 0;\nfunction reducer(estado, acao) {\n  // complete\n}\nestado = reducer(estado, "inc");\nestado = reducer(estado, "inc");\nconsole.log(estado);\n$$, $$let estado = 0;\nfunction reducer(estado, acao) {\n  if (acao === "inc") return estado + 1;\n  return estado;\n}\nestado = reducer(estado, "inc");\nestado = reducer(estado, "inc");\nconsole.log(estado);$$,
'[{"esperado":"2"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'mobile-ux' AND l.slug = 'estado-global-app'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Complete o reducer');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Deixe instalável', 'codigo', 'Adicione display "standalone" ao manifest e imprima o valor.', 'javascript',
$$const manifest = { name: "NerdQuest", short_name: "NerdQuest", start_url: "/" };\n\n// complete e imprima\n$$, $$const manifest = { name: "NerdQuest", short_name: "NerdQuest", start_url: "/", display: "standalone" };\nconsole.log(manifest.display);$$,
'[{"esperado":"standalone"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'mobile-ux' AND l.slug = 'pwa-instalavel'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Deixe instalável');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Leia do cache', 'codigo', 'Imprima o perfil vindo do cache local, ou "sem-rede" como fallback.', 'javascript',
$$const cacheLocal = { perfil: "dados-do-perfil" };\n\n// imprima com fallback\n$$, $$const cacheLocal = { perfil: "dados-do-perfil" };\nconsole.log(cacheLocal.perfil ?? "sem-rede");$$,
'[{"esperado":"dados-do-perfil"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'mobile-ux' AND l.slug = 'offline-first'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Leia do cache');
