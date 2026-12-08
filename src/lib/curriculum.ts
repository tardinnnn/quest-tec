export type CodeExercise = {
  language: "python" | "javascript" | "html" | "sql";
  fileName: string;
  starterCode: string;
  /** Saída exata esperada (trim) para o botão Verificar. Sem saída esperada, é só execução livre. */
  expectedOutput?: string;
  /** Para HTML/CSS: trecho que precisa existir no código para o Verificar passar. */
  expectedContains?: string;
  mission: string;
};

const HTML_SLUGS = new Set(["html-estrutura", "css-estilo", "responsivo-basico"]);
const SQL_SLUGS = new Set(["sql-primeiros-passos", "sql-agregados"]);

type LessonLike = {
  slug?: string | null;
  trilhas?: { slug?: string | null } | null;
  linguagem?: string | null;
  starter_code?: string | null;
  saida_esperada?: string | null;
  expected_contains?: string | null;
};

/**
 * Exercício de código de uma lição.
 * Prioriza colunas reais do banco (linguagem/starter_code/saida_esperada, criadas na
 * migration da Onda 1) e cai para o mapa das lições-seed atuais — assim as lições que
 * já estão no banco ganham missão executável sem depender da migration aplicada.
 */
export function exerciseForLesson(licao: LessonLike): CodeExercise {
  const trilhaSlug = licao.trilhas?.slug ?? "";
  const lang: "python" | "javascript" =
    licao.linguagem === "javascript" || (!licao.linguagem && trilhaSlug === "javascript")
      ? "javascript"
      : "python";

  // Missões por trilha:slug — têm prioridade sobre o mapa por slug (ex.: "funcoes"
  // é Python na trilha Fundamentos e JavaScript na trilha JavaScript).
  const byTrilhaSlug: Record<string, Omit<CodeExercise, "language" | "fileName">> = {
    "fundamentos:o-que-e-programar": {
      starterCode: '# Imprima a mensagem "Olá, Mundo!"\n',
      expectedOutput: "Olá, Mundo!",
      mission: "Faça o programa imprimir exatamente: Olá, Mundo!",
    },
    "fundamentos:variaveis-e-tipos": {
      starterCode: '# Declare idade = 25 e nome = "Ana", depois imprima os dois\n',
      expectedOutput: "25\nAna",
      mission: 'Declare idade = 25 e nome = "Ana" e imprima os dois valores, um por linha.',
    },
    "fundamentos:operadores": {
      starterCode: "# Imprima o resultado da comparação 18 >= 18\n",
      expectedOutput: "True",
      mission: "Imprima o resultado de comparar se 18 é maior ou igual a 18.",
    },
    "fundamentos:condicionais": {
      starterCode: 'idade = 20\n# Se idade >= 18 imprima "Adulto", senão "Menor"\n',
      expectedOutput: "Adulto",
      mission: 'Com idade = 20, seu programa deve imprimir "Adulto".',
    },
    "fundamentos:repeticao": {
      starterCode: "# Use um for com range(5) para imprimir 0, 1, 2, 3, 4 (um por linha)\n",
      expectedOutput: "0\n1\n2\n3\n4",
      mission: "Imprima os números de 0 a 4, um por linha, usando um laço.",
    },
    "fundamentos:funcoes": {
      starterCode: "def soma(a, b):\n    # retorne a soma de a e b\n\n# imprima soma(3, 4)\n",
      expectedOutput: "7",
      mission: "Complete a função soma e imprima soma(3, 4).",
    },
  };

  const bySlug: Record<string, Omit<CodeExercise, "language" | "fileName">> = {
    "ola-mundo": {
      starterCode: '# Imprima a mensagem "Olá, Mundo!"\n',
      expectedOutput: "Olá, Mundo!",
      mission: "Faça o programa imprimir exatamente: Olá, Mundo!",
    },
    variaveis: {
      starterCode: "# Declare idade = 25 e imprima o valor da variável\n",
      expectedOutput: "25",
      mission: "Crie a variável idade valendo 25 e imprima o valor dela.",
    },
    "if-else": {
      starterCode: 'idade = 20\n# Se idade >= 18 imprima "Adulto", senão "Menor"\n',
      expectedOutput: "Adulto",
      mission: 'Com idade = 20, seu programa deve imprimir "Adulto".',
    },
    "console-log": {
      starterCode: '// Imprima "oi" no console\n',
      expectedOutput: "oi",
      mission: 'Faça o programa imprimir exatamente: oi',
    },
    "let-const": {
      starterCode: 'const nome = "Ana";\n// Imprima o nome\n',
      expectedOutput: "Ana",
      mission: "Imprima o nome guardado na constante.",
    },
    funcoes: {
      starterCode: "const soma = (a, b) => a + b;\n// Imprima soma(2, 3)\n",
      expectedOutput: "5",
      mission: "Use a função soma para imprimir o resultado de 2 + 3.",
    },
    algoritmo: {
      starterCode: '# Imprima os passos do bolo, um por linha:\n# misturar, assar, servir\n',
      expectedOutput: "misturar\nassar\nservir",
      mission: "Liste os três passos da receita, um por linha.",
    },
    booleanos: {
      starterCode: "# Imprima o resultado da comparação 18 >= 18\n",
      expectedOutput: "True",
      mission: "Imprima o resultado de comparar se 18 é maior ou igual a 18.",
    },
    "html-estrutura": {
      starterCode:
        '<!doctype html>\n<html lang="pt-BR">\n<body>\n  <!-- monte: <header> com <h1>, e <main> com um <p> -->\n</body>\n</html>\n',
      expectedContains: "<header>",
      mission: "Monte a estrutura da página: um header com h1 e um main com um parágrafo. Veja o resultado no preview.",
    },
    "css-estilo": {
      starterCode:
        '<!doctype html>\n<html lang="pt-BR">\n<head>\n<style>\n  h1 { /* pinte o título de azul */ }\n</style>\n</head>\n<body>\n  <h1>Minha página</h1>\n</body>\n</html>\n',
      expectedContains: "color:",
      mission: "Estilize o h1 com uma cor (color:) e veja o preview mudar.",
    },
    "responsivo-basico": {
      starterCode:
        '<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<style>\n  h1 { font-size: 32px; }\n  /* adicione uma regra @media para telas até 600px */\n</style>\n</head>\n<body>\n  <h1>Minha página</h1>\n</body>\n</html>\n',
      expectedContains: "@media",
      mission: "Adicione uma media query (@media) que reduz o título em telas estreitas.",
    },
    "sql-primeiros-passos": {
      starterCode: "-- Selecione o nome dos alunos com nota >= 7, em ordem alfabética\n",
      expectedOutput: "Ana\nClara",
      mission: "Escreva um SELECT que retorne só o nome de quem tem nota >= 7, em ordem alfabética. A tabela é alunos (id, nome, nota).",
    },
    "sql-agregados": {
      starterCode: "-- Conte quantos alunos têm nota >= 7\n",
      expectedOutput: "2",
      mission: "Use COUNT(*) com WHERE para contar os alunos com nota >= 7.",
    },
    "apis-rest-conceitos": {
      starterCode: '// A missão principal desta aula está no simulador de APIs abaixo.\nconsole.log("Simule GET /produtos e depois POST /produtos");\n',
      mission: "Complete o fluxo no simulador de APIs: GET na lista, POST criando um item e GET em um item só.",
    },
    "jwt-autenticacao": {
      starterCode:
        'const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub21lIjoiQW5hIn0.assinatura";\n// pegue a parte do payload (a do meio), decodifique e imprima o nome\n',
      expectedOutput: "Ana",
      mission: "Decodifique o payload do token e imprima o valor do campo nome.",
    },
    "testes-unitarios": {
      starterCode: "function soma(a, b) {\n  return a + b;\n}\n\n// teste: se soma(2, 2) for 4, imprima \"passou\"\n",
      expectedOutput: "passou",
      mission: "Escreva uma asserção simples: se soma(2, 2) for igual a 4, imprima \"passou\".",
    },
    "web-analytics": {
      starterCode:
        "const impressoes = 1000;\nconst cliques = 40;\n\n// calcule o CTR (cliques / impressões * 100) com 1 casa decimal e imprima como \"4.0%\"\n",
      expectedOutput: "4.0%",
      mission: "Calcule a taxa de cliques (CTR) e imprima no formato \"4.0%\".",
    },
    "qualidade-e-performance": {
      starterCode:
        'const metricas = { lcp: 2.1, cls: 0.05, inp: 180 };\n\n// imprima "LCP ok" se metricas.lcp <= 2.5, senao "LCP ruim"\n',
      expectedOutput: "LCP ok",
      mission: "Avalie o LCP (maior pintura de conteúdo): até 2,5s é considerado bom. Imprima o veredito.",
    },
    "ci-cd-pipeline": {
      starterCode: '// A missão principal desta aula está no simulador de pipeline abaixo.\nconsole.log("push → testes → build → deploy");\n',
      mission: "Execute o pipeline completo no simulador abaixo até o deploy ficar verde.",
    },
    "docker-e-containers": {
      starterCode: '// A missão principal desta aula está no lab de Docker Compose abaixo.\nconsole.log("Complete o compose e valide");\n',
      mission: "Complete o docker-compose.yml no lab abaixo até passar nas 4 exigências.",
    },
    "tendencias-tech": {
      starterCode: 'console.log("Tecnologia nova não é sinônimo de tecnologia útil");\n',
      mission: "Reflita: o código ao lado roda, mas o exercício real é separar hype de evidência no quiz.",
    },
    "design-thinking-inovacao": {
      starterCode: 'console.log("Empatia → definição → ideação → protótipo → teste");\n',
      mission: "O código ao lado é só um lembrete: o exercício real é responder o quiz sobre o processo.",
    },
    "figma-a-assets": {
      starterCode: '// A missão principal desta aula está no lab de protótipo abaixo.\nconsole.log("Clique no título, no card e no CTA para extrair a especificação");\n',
      mission: "Identifique título, card e botão primário no protótipo e extraia a especificação.",
    },
    "design-systems": {
      starterCode: '// A missão principal desta aula está no playground abaixo.\nconsole.log("Escolha a variante certa para cada cenário");\n',
      mission: "Acerte as 3 escolhas de variante no playground do Design System.",
    },
    "estado-global-app": {
      starterCode:
        'let estado = 0;\nfunction reducer(estado, acao) {\n  // se a acao for "inc", retorne estado + 1; senao retorne o estado atual\n}\n\nestado = reducer(estado, "inc");\nestado = reducer(estado, "inc");\nconsole.log(estado);\n',
      expectedOutput: "2",
      mission: "Complete o reducer: duas ações \"inc\" devem levar o estado de 0 a 2.",
    },
    "pwa-instalavel": {
      starterCode:
        'const manifest = { name: "NerdQuest", short_name: "NerdQuest", start_url: "/" };\n\n// adicione display: "standalone" ao manifest e imprima manifest.display\n',
      expectedOutput: "standalone",
      mission: "Adicione a propriedade display com valor \"standalone\" e imprima manifest.display.",
    },
    "offline-first": {
      starterCode:
        'const cacheLocal = { perfil: "dados-do-perfil" };\n\n// imprima o perfil vindo do cache, ou "sem-rede" se nao existir\n',
      expectedOutput: "dados-do-perfil",
      mission: "Leia do cache local com fallback: imprima o perfil em cache, ou \"sem-rede\" se não houver.",
    },
    "mobile-multiplataforma": {
      starterCode: 'console.log("PWA, híbrido, cross-platform ou nativo: o contexto manda");\n',
      mission: "Reflita sobre o contexto (equipe, orçamento, performance) e responda o quiz.",
    },
    "javascript-na-web": {
      starterCode:
        'const p = document.createElement("p");\np.textContent = "Olá, DOM!";\ndocument.body.appendChild(p);\n\n// imprima o texto do parágrafo criado\n',
      expectedOutput: "Olá, DOM!",
      mission: "Depois de criar o elemento, imprima o texto dele com console.log.",
    },
  };

  const fromSlug = licao.slug
    ? byTrilhaSlug[`${trilhaSlug}:${licao.slug}`] || bySlug[licao.slug]
    : undefined;
  const isHtml = licao.linguagem === "html" || (licao.slug ? HTML_SLUGS.has(licao.slug) : false);
  const isSql = licao.linguagem === "sql" || (licao.slug ? SQL_SLUGS.has(licao.slug) : false);
  const language: CodeExercise["language"] = isSql ? "sql" : isHtml ? "html" : lang;
  const starterCode = licao.starter_code || fromSlug?.starterCode || defaultStarter(language === "javascript" ? "javascript" : "python");
  const expectedOutput = isHtml ? undefined : licao.saida_esperada || fromSlug?.expectedOutput || undefined;
  const expectedContains = isHtml ? licao.expected_contains || fromSlug?.expectedContains || undefined : undefined;
  const mission =
    fromSlug?.mission ||
    (expectedOutput
      ? `Faça o programa imprimir exatamente:\n${expectedOutput}`
      : "Escreva um programa, execute e observe a saída.");

  return {
    language,
    fileName:
      language === "python" ? "main.py" : language === "html" ? "index.html" : language === "sql" ? "consulta.sql" : "main.js",
    starterCode,
    expectedOutput,
    expectedContains,
    mission,
  };
}

function defaultStarter(lang: "python" | "javascript"): string {
  return lang === "python"
    ? '# Escreva seu código abaixo\nprint("Olá!")\n'
    : '// Escreva seu código abaixo\nconsole.log("Olá!");\n';
}
