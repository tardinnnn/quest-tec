export type QuizItem = {
  pergunta: string;
  opcoes: string[];
  resposta: number;
  explicacao?: string;
};

/**
 * Normaliza o JSONB `quiz` de uma lição.
 * Aceita os formatos históricos e o formato do Arsenal:
 * - objeto único { pergunta, opcoes, resposta | correta, explicacao? }
 * - array de objetos no mesmo formato
 */
export function normalizeQuiz(raw: unknown): QuizItem[] {
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
  const out: QuizItem[] = [];
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const q = item as Record<string, unknown>;
    if (typeof q.pergunta !== "string" || !Array.isArray(q.opcoes)) continue;
    const opcoes = q.opcoes.filter((o): o is string => typeof o === "string");
    if (opcoes.length < 2) continue;
    const respostaRaw = typeof q.resposta === "number" ? q.resposta : q.correta;
    const resposta =
      typeof respostaRaw === "number" && respostaRaw >= 0 && respostaRaw < opcoes.length
        ? Math.floor(respostaRaw)
        : 0;
    out.push({
      pergunta: q.pergunta,
      opcoes,
      resposta,
      explicacao: typeof q.explicacao === "string" ? q.explicacao : undefined,
    });
  }
  return out;
}
