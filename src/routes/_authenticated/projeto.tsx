import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Award, CheckCircle2, Circle, ExternalLink, Rocket } from "lucide-react";
import { toast } from "sonner";
import { gerarCodigoCertificado } from "@/lib/carreiras";

export const Route = createFileRoute("/_authenticated/projeto")({
  head: () => ({
    meta: [
      { title: "Projeto Final — NerdQuest" },
      { name: "description", content: "O projeto integrador: requisitos, design, front-end, back-end, testes/CI e versão mobile do seu MVP." },
    ],
  }),
  component: ProjetoPage,
});

type Etapa = {
  id: string;
  titulo: string;
  desc: string;
  placeholder: string;
  trilhaSlug: string;
};

const ETAPAS: Etapa[] = [
  {
    id: "requisitos",
    titulo: "1. Requisitos e escopo",
    desc: "Defina o problema, o público e as funcionalidades do MVP. Salve o documento (doc, README ou página).",
    placeholder: "Link do documento de requisitos…",
    trilhaSlug: "engenharia",
  },
  {
    id: "design",
    titulo: "2. Design e protótipo",
    desc: "Desenhe as telas-chave no Figma a partir dos requisitos e extraia cores, tipografia e componentes.",
    placeholder: "Link do protótipo no Figma…",
    trilhaSlug: "mobile-ux",
  },
  {
    id: "frontend",
    titulo: "3. MVP Front-End",
    desc: "Construa a interface (HTML/CSS/JS ou framework) fiel ao protótipo e publique o preview.",
    placeholder: "URL do preview publicado…",
    trilhaSlug: "frontend",
  },
  {
    id: "backend",
    titulo: "4. MVP Back-End e dados",
    desc: "API REST com banco de dados real, autenticação e regras de negócio. Documente os endpoints.",
    placeholder: "Link do repo ou da documentação da API…",
    trilhaSlug: "backend-dados",
  },
  {
    id: "qualidade",
    titulo: "5. Qualidade, testes e CI/CD",
    desc: "Testes automatizados rodando no pipeline a cada push, com build e deploy em verde.",
    placeholder: "Link do pipeline (GitHub Actions)…",
    trilhaSlug: "qualidade-devops",
  },
  {
    id: "mobile",
    titulo: "6. Versão mobile (PWA)",
    desc: "Faça o produto instalável e usável no celular: manifest, responsividade e cache offline básico.",
    placeholder: "URL instalável do app…",
    trilhaSlug: "mobile-ux",
  },
];

type Linha = { etapa: string; url: string | null; concluida: boolean };

function urlValida(v: string) {
  return /^https?:\/\/\S+$/i.test(v.trim());
}

function ProjetoPage() {
  const { userId } = Route.useRouteContext();
  const qc = useQueryClient();
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [concluidas, setConcluidas] = useState<Set<string>>(new Set());
  const [salvando, setSalvando] = useState<string | null>(null);
  const [emitindo, setEmitindo] = useState(false);

  const { data: linhas, isLoading, isError } = useQuery({
    queryKey: ["projeto_progresso", userId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("projeto_progresso")
        .select("etapa, url, concluida")
        .eq("user_id", userId);
      if (error) throw error;
      return data as Linha[];
    },
  });

  const { data: meuCertificado } = useQuery({
    queryKey: ["certificado_projeto", userId],
    queryFn: async () => {
      const { data } = await (supabase as any)
        .from("certificados")
        .select("*")
        .eq("user_id", userId)
        .eq("slug", "projeto-final")
        .maybeSingle();
      return data as { codigo: string; titulo: string } | null;
    },
  });

  useEffect(() => {
    if (!linhas) return;
    const u: Record<string, string> = {};
    const c = new Set<string>();
    for (const l of linhas) {
      if (l.url) u[l.etapa] = l.url;
      if (l.concluida) c.add(l.etapa);
    }
    setUrls(u);
    setConcluidas(c);
  }, [linhas]);

  const feitas = ETAPAS.filter((e) => concluidas.has(e.id)).length;
  const pct = Math.round((feitas / ETAPAS.length) * 100);
  const tudoFeito = feitas === ETAPAS.length;

  async function salvar(etapa: Etapa, concluir: boolean) {
    const url = (urls[etapa.id] ?? "").trim();
    if (concluir && !urlValida(url)) {
      toast.error("Cole um link válido (https://…) do artefato desta etapa para concluir.");
      return;
    }
    setSalvando(etapa.id);
    const { error } = await (supabase as any).from("projeto_progresso").upsert(
      {
        user_id: userId,
        etapa: etapa.id,
        url: url || null,
        concluida: concluir,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,etapa" },
    );
    setSalvando(null);
    if (error) {
      toast.error("Não foi possível salvar agora.");
      return;
    }
    setConcluidas((prev) => {
      const next = new Set(prev);
      if (concluir) next.add(etapa.id);
      else next.delete(etapa.id);
      return next;
    });
    qc.invalidateQueries({ queryKey: ["projeto_progresso", userId] });
    toast.success(concluir ? `Etapa concluída: ${etapa.titulo}` : "Progresso salvo.");
  }

  async function emitirCertificado() {
    if (!tudoFeito || emitindo) return;
    setEmitindo(true);
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    // XP idempotente do projeto + certificado único por usuário
    await supabase.rpc("conceder_xp", {
      _atividade_tipo: "projeto_final",
      _atividade_ref: "projeto-final",
      _xp: 150,
      _client_tz: tz,
    });
    const codigo = gerarCodigoCertificado();
    const { error } = await (supabase as any).from("certificados").insert({
      user_id: userId,
      trilha_id: null,
      slug: "projeto-final",
      titulo: "Projeto Integrador — MVP ponta a ponta",
      codigo,
    });
    setEmitindo(false);
    if (error) {
      toast.error("Certificado indisponível no momento. Tente novamente.");
      return;
    }
    toast.success("🎉 Projeto concluído! Certificado emitido.");
    qc.invalidateQueries({ queryKey: ["certificado_projeto", userId] });
    qc.invalidateQueries({ queryKey: ["certificados", userId] });
    qc.invalidateQueries({ queryKey: ["profile", userId] });
  }

  if (isLoading) return <p className="py-10 text-center text-muted-foreground">Carregando seu projeto…</p>;

  if (isError) {
    return (
      <Card className="p-6 text-center">
        <p className="font-black">Progresso ainda não disponível</p>
        <p className="mt-1 text-sm text-muted-foreground">
          As etapas são salvas no banco assim que a migration da Onda 6 for aplicada. Tente novamente em instantes.
        </p>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-10">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-black">
          <Rocket className="h-7 w-7 text-primary" /> Projeto Final Integrador
        </h1>
        <p className="mt-1 text-muted-foreground">
          Um produto só, seis entregas: requisitos → design → front-end → back-end/dados → qualidade/CI → mobile/PWA.
          Cada etapa pede o link do artefato real (repo, protótipo, deploy).
        </p>
      </div>

      <Card className="border-primary/30 p-5">
        <div className="mb-2 flex items-center justify-between">
          <p className="font-black">
            {feitas} de {ETAPAS.length} etapas concluídas
          </p>
          <span className="text-sm font-bold text-primary">{pct}%</span>
        </div>
        <Progress value={pct} className="h-3" />
        {tudoFeito && !meuCertificado && (
          <Button className="mt-4 w-full bg-gradient-primary font-black" onClick={emitirCertificado} disabled={emitindo}>
            <Award className="mr-2 h-4 w-4" /> {emitindo ? "Emitindo…" : "Emitir certificado do projeto (+150 XP)"}
          </Button>
        )}
        {meuCertificado && (
          <p className="mt-4 flex items-center gap-2 rounded-xl bg-success/15 p-3 text-sm font-bold text-success">
            <Award className="h-5 w-5 shrink-0" />
            Certificado emitido · código <code className="rounded bg-background/60 px-1.5 py-0.5 font-mono">{meuCertificado.codigo}</code>
          </p>
        )}
      </Card>

      {ETAPAS.map((etapa) => {
        const done = concluidas.has(etapa.id);
        const url = urls[etapa.id] ?? "";
        return (
          <Card key={etapa.id} className={`p-5 ${done ? "border-success/40" : ""}`}>
            <div className="flex items-start gap-3">
              {done ? (
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-success" />
              ) : (
                <Circle className="mt-0.5 h-6 w-6 shrink-0 text-muted-foreground" />
              )}
              <div className="min-w-0 flex-1">
                <h2 className="font-black">{etapa.titulo}</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">{etapa.desc}</p>
                <p className="mt-1 text-xs">
                  <Link to="/trilha/$slug" params={{ slug: etapa.trilhaSlug }} className="font-semibold text-primary hover:underline">
                    Reforço na trilha →
                  </Link>
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <input
                    value={url}
                    onChange={(e) => setUrls((u) => ({ ...u, [etapa.id]: e.target.value }))}
                    placeholder={etapa.placeholder}
                    inputMode="url"
                    className="min-w-[220px] flex-1 rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/50"
                    aria-label={`Link da etapa ${etapa.titulo}`}
                  />
                  {urlValida(url) && (
                    <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                      abrir <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => void salvar(etapa, false)} disabled={salvando === etapa.id}>
                    Salvar link
                  </Button>
                  <Button
                    size="sm"
                    className={done ? "bg-secondary text-foreground" : "bg-success font-bold text-success-foreground hover:bg-success/90"}
                    onClick={() => void salvar(etapa, !done)}
                    disabled={salvando === etapa.id}
                  >
                    {salvando === etapa.id ? "Salvando…" : done ? "Reabrir etapa" : "Marcar como concluída"}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
