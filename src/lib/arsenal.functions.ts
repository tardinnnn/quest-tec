import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const inputSchema = z.object({
  assunto: z.string().trim().min(3).max(4000),
  modo: z.enum(["auto", "nova_trilha", "incrementar"]).default("auto"),
  trilhaId: z.string().uuid().nullable().optional(),
  quantidade: z.number().int().min(1).max(8).default(4),
});

type Gerado = {
  acao: "nova_trilha" | "incrementar";
  trilha: { slug: string; titulo: string; descricao: string; cor: string; icone: string };
  licoes: Array<{
    slug: string;
    titulo: string;
    tipo: "teoria" | "quiz" | "codigo";
    conteudo_teorico: string;
    xp_recompensa: number;
    quiz: null | { pergunta: string; opcoes: string[]; resposta: number; explicacao?: string }[];
  }>;
};

const ICONES = ["Sparkles", "Brain", "Layers", "Boxes", "GitBranch", "Ruler", "Server", "BookOpen"];

function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

async function gerarComIA(payload: {
  assunto: string;
  modo: string;
  quantidade: number;
  trilhas: { id: string; slug: string; titulo: string; descricao: string | null }[];
  trilhaAlvo?: { titulo: string; licoes: string[] } | null;
}): Promise<Gerado> {
  const apiKey = process.env.LOVABLE_API_KEY;
  if (!apiKey) throw new Error("IA indisponível: chave ausente.");

  const system = `Você é o gerador de conteúdo do NerdQuest, um app de estudos gamificado em português do Brasil.
Receberá um assunto colado pelo usuário e deve transformá-lo em conteúdo de trilha.

Trilhas existentes:
${payload.trilhas.map((t) => `- ${t.titulo} (slug: ${t.slug}) — ${t.descricao ?? ""}`).join("\n") || "(nenhuma)"}

${payload.trilhaAlvo ? `Trilha alvo: ${payload.trilhaAlvo.titulo}. Lições já existentes: ${payload.trilhaAlvo.licoes.join("; ")}. NÃO repita esses temas.` : ""}

Modo pedido: ${payload.modo}. Se "auto", decida: se o assunto encaixa bem numa trilha existente, use acao="incrementar" com o slug dela; senão acao="nova_trilha".

Responda SOMENTE com JSON válido (sem markdown) neste formato:
{
  "acao": "nova_trilha" | "incrementar",
  "trilha": { "slug": "...", "titulo": "...", "descricao": "...", "cor": "#a855f7", "icone": "um de: ${ICONES.join(", ")}" },
  "licoes": [
    {
      "slug": "...",
      "titulo": "...",
      "tipo": "teoria" | "quiz" | "codigo",
      "conteudo_teorico": "HTML simples com <h3>, <p>, <ul>, <li>, <pre><code>. Conteúdo denso, didático, com exemplos. Mínimo 1200 caracteres.",
      "xp_recompensa": 10,
      "quiz": [ { "pergunta": "...", "opcoes": ["a","b","c","d"], "resposta": 0, "explicacao": "..." } ]
    }
  ]
}
Gere exatamente ${payload.quantidade} lições, sem lacunas no conteúdo, cada uma com 2 a 3 perguntas de quiz.`;

  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: system },
        { role: "user", content: payload.assunto },
      ],
    }),
  });

  if (res.status === 429) throw new Error("Limite de uso da IA atingido. Tente novamente em instantes.");
  if (res.status === 402) throw new Error("Créditos de IA esgotados no workspace Lovable.");
  if (!res.ok) throw new Error("Falha ao gerar conteúdo com a IA.");

  const json = (await res.json()) as any;
  const texto: string = json?.choices?.[0]?.message?.content ?? "";
  const limpo = texto.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  const inicio = limpo.indexOf("{");
  const fim = limpo.lastIndexOf("}");
  if (inicio === -1 || fim === -1) throw new Error("A IA retornou um formato inesperado.");
  return JSON.parse(limpo.slice(inicio, fim + 1)) as Gerado;
}

export const gerarConteudoArsenal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => inputSchema.parse(raw))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    // Arsenal gera conteúdo com service role e consome créditos de IA: só admins.
    const userId = (context as any).userId as string;
    const { data: isAdmin, error: roleError } = await supabase.rpc("has_role", {
      _user_id: userId,
      _role: "admin",
    });
    if (roleError || !isAdmin) throw new Error("Acesso restrito a administradores.");

    const { data: trilhas, error: errT } = await supabase
      .from("trilhas")
      .select("id, slug, titulo, descricao")
      .eq("ativo", true)
      .order("ordem");
    if (errT) throw new Error("Não foi possível carregar as trilhas.");

    let trilhaAlvo: { titulo: string; licoes: string[] } | null = null;
    if (data.trilhaId) {
      const alvo = (trilhas ?? []).find((t) => t.id === data.trilhaId);
      if (alvo) {
        const { data: ls } = await supabase.from("licoes").select("titulo").eq("trilha_id", alvo.id);
        trilhaAlvo = { titulo: alvo.titulo, licoes: (ls ?? []).map((l) => l.titulo) };
      }
    }

    const gerado = await gerarComIA({
      assunto: data.assunto,
      modo: data.modo,
      quantidade: data.quantidade,
      trilhas: trilhas ?? [],
      trilhaAlvo,
    });

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Descobre a trilha destino
    let trilhaId = data.modo === "nova_trilha" ? null : data.trilhaId ?? null;
    if (!trilhaId && gerado.acao === "incrementar" && data.modo !== "nova_trilha") {
      const match = (trilhas ?? []).find(
        (t) => t.slug === gerado.trilha?.slug || t.titulo.toLowerCase() === gerado.trilha?.titulo?.toLowerCase(),
      );
      trilhaId = match?.id ?? null;
    }

    let trilhaSlug: string;
    let trilhaTitulo: string;
    let criouTrilha = false;

    if (trilhaId) {
      const t = (trilhas ?? []).find((x) => x.id === trilhaId)!;
      trilhaSlug = t.slug;
      trilhaTitulo = t.titulo;
    } else {
      const base = slugify(gerado.trilha?.slug || gerado.trilha?.titulo || data.assunto);
      let slug = base || `trilha-${Date.now()}`;
      let n = 1;
      while ((trilhas ?? []).some((t) => t.slug === slug)) slug = `${base}-${++n}`;

      const icone = ICONES.includes(gerado.trilha?.icone) ? gerado.trilha.icone : "Sparkles";
      const cor = /^#[0-9a-fA-F]{6}$/.test(gerado.trilha?.cor ?? "") ? gerado.trilha.cor : "#a855f7";

      const { data: nova, error } = await supabaseAdmin
        .from("trilhas")
        .insert({
          slug,
          titulo: (gerado.trilha?.titulo ?? data.assunto).slice(0, 120),
          descricao: (gerado.trilha?.descricao ?? "").slice(0, 400),
          cor,
          icone,
          ordem: (trilhas?.length ?? 0) + 1,
          ativo: true,
        })
        .select("id, slug, titulo")
        .single();
      if (error) throw new Error("Não foi possível criar a trilha.");
      trilhaId = nova.id;
      trilhaSlug = nova.slug;
      trilhaTitulo = nova.titulo;
      criouTrilha = true;
    }

    const { data: existentes } = await supabaseAdmin
      .from("licoes")
      .select("slug, ordem")
      .eq("trilha_id", trilhaId);
    const usados = new Set((existentes ?? []).map((l) => l.slug));
    let ordem = Math.max(0, ...(existentes ?? []).map((l) => l.ordem ?? 0));

    const linhas = (gerado.licoes ?? []).slice(0, data.quantidade).map((l) => {
      let slug = slugify(l.slug || l.titulo) || `licao-${Date.now()}`;
      let n = 1;
      while (usados.has(slug)) slug = `${slugify(l.slug || l.titulo)}-${++n}`;
      usados.add(slug);
      ordem += 1;
      const tipo = ["teoria", "quiz", "codigo"].includes(l.tipo) ? l.tipo : "teoria";
      return {
        trilha_id: trilhaId!,
        slug,
        titulo: (l.titulo ?? "Lição").slice(0, 160),
        tipo: tipo as "teoria" | "quiz" | "codigo",
        conteudo_teorico: l.conteudo_teorico ?? "",
        quiz: Array.isArray(l.quiz) && l.quiz.length ? (l.quiz as any) : null,
        xp_recompensa: Math.min(Math.max(Number(l.xp_recompensa) || 10, 5), 100),
        ordem,
        requer_premium: false,
      };
    });

    if (!linhas.length) throw new Error("A IA não gerou lições utilizáveis.");

    const { error: errIns } = await supabaseAdmin.from("licoes").insert(linhas);
    if (errIns) throw new Error("Não foi possível salvar as lições.");

    return {
      criouTrilha,
      trilhaSlug,
      trilhaTitulo,
      licoes: linhas.map((l) => l.titulo),
    };
  });
