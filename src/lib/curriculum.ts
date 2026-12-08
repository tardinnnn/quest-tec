export type CodeExercise = {
  language: "python" | "javascript";
  fileName: string;
  starterCode: string;
  /** Saída exata esperada (trim) para o botão Verificar. Sem saída esperada, é só execução livre. */
  expectedOutput?: string;
  mission: string;
};

type LessonLike = {
  slug?: string | null;
  trilhas?: { slug?: string | null } | null;
  linguagem?: string | null;
  starter_code?: string | null;
  saida_esperada?: string | null;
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
  };

  const fromSlug = licao.slug
    ? byTrilhaSlug[`${trilhaSlug}:${licao.slug}`] || bySlug[licao.slug]
    : undefined;
  const starterCode = licao.starter_code || fromSlug?.starterCode || defaultStarter(lang);
  const expectedOutput = licao.saida_esperada || fromSlug?.expectedOutput || undefined;
  const mission =
    fromSlug?.mission ||
    (expectedOutput
      ? `Faça o programa imprimir exatamente:\n${expectedOutput}`
      : "Escreva um programa, execute e observe a saída.");

  return {
    language: lang,
    fileName: lang === "python" ? "main.py" : "main.js",
    starterCode,
    expectedOutput,
    mission,
  };
}

function defaultStarter(lang: "python" | "javascript"): string {
  return lang === "python"
    ? '# Escreva seu código abaixo\nprint("Olá!")\n'
    : '// Escreva seu código abaixo\nconsole.log("Olá!");\n';
}
