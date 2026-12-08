-- =========================================
-- ONDA 4: trilha Qualidade, DevOps & Nuvem (Bloco 4)
-- Requer as migrations anteriores.
-- =========================================

INSERT INTO public.trilhas (slug, titulo, descricao, cor, icone, ordem) VALUES
('qualidade-devops', 'Qualidade, DevOps & Nuvem', 'Testes, CI/CD, Docker e nuvem — do commit ao deploy com segurança.', '#06b6d4', 'Server', 40)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.modulos (trilha_id, slug, titulo, descricao, ordem)
SELECT t.id, 'qualidade-e-entrega', 'Qualidade e entrega', 'Tendências, métricas, testes, performance, pipeline, containers e nuvem.', 1
FROM public.trilhas t WHERE t.slug = 'qualidade-devops'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 1) Tendências disruptivas
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo)
SELECT t.id, m.id, 'tendencias-tech', 'Tecnologias disruptivas: o que importa', 'teoria',
$$<h3>Disruptiva ≠ moda passageira</h3><p>Uma tecnologia é <strong>disruptiva</strong> quando muda como as pessoas trabalham ou consomem — não quando sai uma manchete. Inteligência artificial generativa, computação em nuvem e mobile foram disruptivas; o teste é simples: <em>daqui a 3 anos, isso ainda estará no fluxo de trabalho?</em></p><h3>Como avaliar uma tendência</h3><ul><li>Resolve uma dor real e mensurável?</li><li>Tem ecossistema (ferramentas, profissionais, docs)?</li><li>Custo de adoção vs. benefício claro?</li></ul><p>Profissional maduro não persegue hype nem ignora o futuro: adota cedo em pequena escala, mede e decide com dados. No quiz, escolha a atitude de quem avalia com evidência.</p>$$,
'{"pergunta":"Qual é a melhor forma de reagir a uma tecnologia nova e hypada?","opcoes":["Migrar tudo imediatamente","Ignorar até virar obrigatória","Testar em pequena escala e medir resultado","Copiar o concorrente"],"resposta":2,"explicacao":"Piloto pequeno + medição: evidência antes de apostar a operação."}'::jsonb,
10, 1, false, 'Avaliar tendências com critério (piloto + métrica)', 10, 'javascript',
$$console.log("Tecnologia nova não é sinônimo de tecnologia útil");\n$$,
$$console.log("Tecnologia nova não é sinônimo de tecnologia útil");$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'qualidade-e-entrega'
WHERE t.slug = 'qualidade-devops'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 2) Web analytics
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, saida_esperada)
SELECT t.id, m.id, 'web-analytics', 'Web analytics: meça o que importa', 'teoria',
$$<h3>Tráfego sem métrica é achismo</h3><p>Web analytics é medir o comportamento no site para decidir: o que manter, o que corrigir, onde investir. As métricas-base:</p><ul><li><strong>Visitas/sessões</strong> — quantas pessoas vieram</li><li><strong>CTR</strong> — cliques ÷ impressões (taxa de clique)</li><li><strong>Conversão</strong> — visitantes que viraram clientes ÷ visitas</li><li><strong>Abandono</strong> — onde as pessoas desistem (ex.: carrinho)</li></ul><h3>Métrica acionável, não vaidade</h3><p>"10 mil visitas" sem conversão diz pouco. A pergunta certa é: <em>qual métrica, se melhorar 1%, muda o resultado do negócio?</em> Essa é a sua métrica-norte.</p><pre><code>CTR = cliques / impressões × 100</code></pre>$$,
'{"pergunta":"O que é CTR?","opcoes":["Custo total de revisões","Cliques divididos pelas impressões (em %)","Tempo médio na página","Quantidade de sessões"],"resposta":1,"explicacao":"CTR = cliques ÷ impressões × 100."}'::jsonb,
15, 2, false, 'Calcular CTR e escolher métricas acionáveis', 12, 'javascript',
$$const impressoes = 1000;\nconst cliques = 40;\n\n// calcule o CTR (cliques / impressões * 100) com 1 casa decimal e imprima como "4.0%"\n$$,
$$const impressoes = 1000;\nconst cliques = 40;\nconsole.log((cliques / impressoes * 100).toFixed(1) + "%");$$,
$$4.0%$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'qualidade-e-entrega'
WHERE t.slug = 'qualidade-devops'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 3) Testes unitários
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, saida_esperada)
SELECT t.id, m.id, 'testes-unitarios', 'Testes unitários com Jest', 'teoria',
$$<h3>Teste é código que verifica código</h3><p>Um <strong>teste unitário</strong> exercita uma unidade pequena (uma função) com entradas conhecidas e afirma o resultado esperado. Com Jest:</p><pre><code>test("soma dois números", () =&gt; {\n  expect(soma(2, 2)).toBe(4);\n});</code></pre><h3>O padrão AAA</h3><ul><li><strong>Arrange</strong> — prepara entradas e contexto</li><li><strong>Act</strong> — executa a ação</li><li><strong>Assert</strong> — afirma o resultado</li></ul><p>Bons testes são rápidos, isolados e legíveis: o nome do teste é a especificação. Rode testes a <strong>cada mudança</strong> — é a rede de segurança que permite refatorar sem medo.</p>$$,
'{"pergunta":"Qual é a ordem do padrão AAA em um teste?","opcoes":["Act, Assert, Arrange","Arrange, Act, Assert","Assert, Arrange, Act","Arrange, Assert, Act"],"resposta":1,"explicacao":"Arrange (prepara) → Act (executa) → Assert (afirma)."}'::jsonb,
15, 3, false, 'Escrever asserções simples no espírito do Jest', 12, 'javascript',
$$function soma(a, b) {\n  return a + b;\n}\n\n// teste: se soma(2, 2) for 4, imprima "passou"\n$$,
$$function soma(a, b) {\n  return a + b;\n}\nif (soma(2, 2) === 4) console.log("passou");$$,
$$passou$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'qualidade-e-entrega'
WHERE t.slug = 'qualidade-devops'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 4) Qualidade web / performance
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo, saida_esperada)
SELECT t.id, m.id, 'qualidade-e-performance', 'Qualidade web: performance e acessibilidade', 'teoria',
$$<h3>Performance é experiência, não luxo</h3><p>Os <strong>Core Web Vitals</strong> medem a experiência real do usuário:</p><ul><li><strong>LCP</strong> (Largest Contentful Paint) — quando o conteúdo principal aparece; bom ≤ 2,5s</li><li><strong>CLS</strong> (Cumulative Layout Shift) — "pulos" de layout; bom ≤ 0,1</li><li><strong>INP</strong> (Interaction to Next Paint) — resposta a cliques; bom ≤ 200ms</li></ul><h3>Qualidade também é acesso</h3><p>HTML semântico, contraste suficiente, foco visível e navegação por teclado fazem seu site funcionar para mais gente — e mecanismos de busca adoram. Meça antes de otimizar: Lighthouse e o campo (dados reais) contam histórias diferentes.</p>$$,
'{"pergunta":"Qual métrica mede a estabilidade visual (pulos de layout)?","opcoes":["LCP","CLS","INP","CTR"],"resposta":1,"explicacao":"CLS mede deslocamentos de layout. Bom é ≤ 0,1."}'::jsonb,
15, 4, false, 'Interpretar LCP/CLS/INP e limites saudáveis', 12, 'javascript',
$$const metricas = { lcp: 2.1, cls: 0.05, inp: 180 };\n\n// imprima "LCP ok" se metricas.lcp &lt;= 2.5, senao "LCP ruim"\n$$,
$$const metricas = { lcp: 2.1, cls: 0.05, inp: 180 };\nconsole.log(metricas.lcp &lt;= 2.5 ? "LCP ok" : "LCP ruim");$$,
$$LCP ok$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'qualidade-e-entrega'
WHERE t.slug = 'qualidade-devops'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 5) CI/CD
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo)
SELECT t.id, m.id, 'ci-cd-pipeline', 'CI/CD: do commit ao deploy', 'teoria',
$$<h3>Integração contínua (CI)</h3><p>A cada push, um robô roda testes e build automaticamente. Quebrou? O pipeline fica vermelho <strong>antes</strong> de chegar ao usuário. É o fim do "na minha máquina funcionava".</p><h3>Entrega contínua (CD)</h3><p>Passando nos testes, o mesmo pipeline monta o artefato, publica a imagem e faz o deploy — com health check e rollback em um clique se algo sair do ar.</p><ul><li>Pipeline rápido (minutos, não horas)</li><li>Etapas determinísticas: instalar → testar → buildar → publicar</li><li>Segredos fora do código, só no ambiente do CI</li></ul><p>No simulador abaixo, execute o pipeline completo e observe cada etapa.</p>$$,
'{"pergunta":"Qual é o papel do CI logo após um push?","opcoes":["Fazer backup do banco","Rodar testes e build automaticamente","Responder o suporte","Publicar nas redes sociais"],"resposta":1,"explicacao":"CI roda testes/build a cada push e sinaliza quebras cedo."}'::jsonb,
15, 5, false, 'Descrever as etapas de um pipeline CI/CD', 12, 'javascript',
$$// A missão principal desta aula está no simulador de pipeline abaixo.\nconsole.log("push → testes → build → deploy");\n$$,
$$// ver simulador: checkout → npm ci → npm test → build → docker → deploy$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'qualidade-e-entrega'
WHERE t.slug = 'qualidade-devops'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 6) Docker Compose (lab)
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo)
SELECT t.id, m.id, 'docker-e-containers', 'Docker na prática: Compose', 'teoria',
$$<h3>Imagem é a receita; container é o bolo</h3><p>Uma <strong>imagem</strong> Docker empacota aplicação + dependências. Um <strong>container</strong> é essa imagem rodando. "Funciona na minha máquina" morre aqui: o ambiente viaja junto.</p><h3>Compose: vários serviços, um arquivo</h3><pre><code>services:\n  web:\n    image: nginx:alpine\n    ports:\n      - "8080:80"\n    restart: unless-stopped</code></pre><ul><li><code>ports</code> — "8080:80" = porta do hospedeiro : porta do container</li><li><code>restart</code> — sobe de novo sozinho se cair</li><li><code>volumes</code> — dados que sobrevivem ao container</li></ul><p>Complete o lab abaixo: publique a porta e configure o restart para o validador aprovar.</p>$$,
'{"pergunta":"Em \"8080:80\", o que significa cada número?","opcoes":["Porta do container : porta do hospedeiro","Porta do hospedeiro : porta do container","IP : porta","HTTP : HTTPS"],"resposta":1,"explicacao":"Primeiro o hospedeiro (8080), depois o container (80)."}'::jsonb,
20, 6, false, 'Completar um docker-compose.yml válido', 16, 'javascript',
$$// A missão principal desta aula está no lab de Docker Compose abaixo.\nconsole.log("Complete o compose e valide");\n$$,
$$// ver lab: services + image + ports "8080:80" + restart unless-stopped$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'qualidade-e-entrega'
WHERE t.slug = 'qualidade-devops'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- 7) Nuvem e servidores
INSERT INTO public.licoes (trilha_id, modulo_id, slug, titulo, tipo, conteudo_teorico, quiz, xp_recompensa, ordem, requer_premium, objetivo, duracao_min, linguagem, starter_code, solucao_codigo)
SELECT t.id, m.id, 'nuvem-e-servidores', 'Nuvem e servidores: AWS, Azure, GCP e Nginx', 'teoria',
$$<h3>Nuvem é computador de outro, com superpoderes</h3><p>Em vez de comprar servidor, você <strong>aluga sob demanda</strong>: máquinas (EC2 na AWS), armazenamento de objetos (S3), bancos gerenciados (RDS) — e paga pelo uso. Azure (Microsoft) e Google Cloud oferecem o mesmo cardápio com outros temperos.</p><h3>Nginx: o porteiro da aplicação</h3><p>O <strong>Nginx</strong> costuma ficar na frente: recebe as requisições, serve arquivos estáticos, termina o HTTPS e distribui entre várias instâncias (balanceamento). É uma peça pequena que resolve muita dor.</p><h3>Escalar: vertical vs. horizontal</h3><p><strong>Vertical</strong> = máquina maior. <strong>Horizontal</strong> = mais máquinas atrás de um balanceador. Aplicações bem desenhadas escalam para os lados.</p>$$,
'{"pergunta":"Qual serviço é armazenamento de objetos na AWS?","opcoes":["EC2","RDS","S3","Nginx"],"resposta":2,"explicacao":"S3 guarda objetos/arquivos; EC2 é máquina virtual e RDS é banco gerenciado."}'::jsonb,
15, 7, false, 'Distinguir S3/EC2/RDS e o papel do Nginx', 12, NULL,
$$# Nada para executar aqui — reflita e responda o quiz\nprint("S3 guarda arquivos, EC2 roda máquinas, RDS cuida do banco")\n$$,
$$print("S3 guarda arquivos, EC2 roda máquinas, RDS cuida do banco")$$
FROM public.trilhas t JOIN public.modulos m ON m.trilha_id = t.id AND m.slug = 'qualidade-e-entrega'
WHERE t.slug = 'qualidade-devops'
ON CONFLICT (trilha_id, slug) DO NOTHING;

-- ---------- Exercícios ----------
INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Sua primeira asserção', 'codigo', 'Se soma(2, 2) for 4, imprima "passou".', 'javascript',
$$function soma(a, b) {\n  return a + b;\n}\n\n// teste a soma\n$$, $$function soma(a, b) {\n  return a + b;\n}\nif (soma(2, 2) === 4) console.log("passou");$$,
'[{"esperado":"passou"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'qualidade-devops' AND l.slug = 'testes-unitarios'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Sua primeira asserção');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Calcule o CTR', 'codigo', 'Com 1000 impressões e 40 cliques, imprima o CTR como "4.0%".', 'javascript',
$$const impressoes = 1000;\nconst cliques = 40;\n\n// imprima o CTR\n$$, $$const impressoes = 1000;\nconst cliques = 40;\nconsole.log((cliques / impressoes * 100).toFixed(1) + "%");$$,
'[{"esperado":"4.0%"}]'::jsonb, 10, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'qualidade-devops' AND l.slug = 'web-analytics'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Calcule o CTR');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Pipeline verde', 'simulacao', 'Execute o pipeline no simulador até o deploy concluir.', 'javascript',
$$// ver simulador abaixo\n$$, $$// checkout -> npm ci -> npm test -> build -> docker -> deploy$$,
'[]'::jsonb, 15, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'qualidade-devops' AND l.slug = 'ci-cd-pipeline'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Pipeline verde');

INSERT INTO public.exercicios (licao_id, titulo, tipo, enunciado, linguagem, starter_code, solucao_codigo, casos_teste, xp_recompensa, ordem)
SELECT l.id, 'Compose válido', 'lab_guiado', 'Complete o docker-compose.yml: porta publicada e restart configurado.', 'javascript',
$$// ver lab abaixo\n$$, $$// ports: "8080:80" + restart: unless-stopped$$,
'[]'::jsonb, 15, 1
FROM public.licoes l JOIN public.trilhas t ON t.id = l.trilha_id
WHERE t.slug = 'qualidade-devops' AND l.slug = 'docker-e-containers'
AND NOT EXISTS (SELECT 1 FROM public.exercicios e WHERE e.licao_id = l.id AND e.titulo = 'Compose válido');
