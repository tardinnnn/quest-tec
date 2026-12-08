import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ArrowLeft, Heart, Zap, CheckCircle2, XCircle, Lock,
  MessageSquare, Send, Flame, CircleCheck, Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { nivelDaLicao } from "@/components/trilha-ui";
import { CodeExecutor } from "@/components/code-executor";
import { GitSimulator } from "@/components/git-simulator";
import { ApiSimulator } from "@/components/api-simulator";
import { CiSimulator } from "@/components/ci-simulator";
import { DockerLab } from "@/components/docker-lab";
import { FigmaLab } from "@/components/figma-lab";
import { DesignSystemLab } from "@/components/design-system-lab";
import { sanitizeHtml } from "@/lib/sanitize";
import { normalizeQuiz } from "@/lib/quiz";
import { exerciseForLesson } from "@/lib/curriculum";

export const Route = createFileRoute("/_authenticated/licao/$trilha/$licao")({
  head: () => ({
    meta: [
      { title: "Lição — NerdQuest" },
      { name: "description", content: "Estude a teoria, pratique no editor e ganhe XP concluindo a lição." },
    ],
  }),
  component: LicaoPage,
});

const VIDAS_MAX = 5;

function LicaoPage() {
  const { trilha: trilhaSlug, licao: licaoId } = Route.useParams();
  const { userId } = Route.useRouteContext();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: licao, isLoading } = useQuery({
    queryKey: ["licao", licaoId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("licoes")
        .select("*, trilhas(titulo, cor, slug)")
        .eq("id", licaoId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const { data: jaFeita } = useQuery({
    queryKey: ["licao_feita", userId, licaoId],
    queryFn: async () => {
      const { data } = await supabase
        .from("xp_events")
        .select("id")
        .eq("user_id", userId)
        .eq("atividade_tipo", "licao_completa")
        .eq("atividade_ref", licaoId)
        .maybeSingle();
      return !!data;
    },
  });

  const { data: comentarios, isLoading: comentariosLoading, isError: comentariosError } = useQuery({
    queryKey: ["comentarios", licaoId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("comentarios_licao")
        .select("*")
        .eq("licao_id", licaoId)
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data as Array<{ id: string; user_id: string; conteudo: string; username: string | null; display_name: string | null; created_at: string }>;
    },
  });

  const { data: meuPerfil } = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => (await supabase.from("profiles").select("username, display_name").eq("id", userId).maybeSingle()).data,
  });

  const [selected, setSelected] = useState<number | null>(null);
  const [acertou, setAcertou] = useState<boolean | null>(null);
  const [xpGanho, setXpGanho] = useState(0);
  const [nivelSubiu, setNivelSubiu] = useState(false);
  const [showXpBurst, setShowXpBurst] = useState(false);
  const [vidas, setVidas] = useState(VIDAS_MAX);
  const [quizIndex, setQuizIndex] = useState(0);
  const [xpConcedido, setXpConcedido] = useState(false);
  const [comentarioTxt, setComentarioTxt] = useState("");
  const [enviandoComentario, setEnviandoComentario] = useState(false);

  useEffect(() => {
    setSelected(null); setAcertou(null); setXpGanho(0);
    setVidas(VIDAS_MAX); setQuizIndex(0); setXpConcedido(false);
  }, [licaoId]);

  if (isLoading) {
    return <div className="grid min-h-[50vh] place-items-center text-muted-foreground">Carregando lição…</div>;
  }

  if (!licao) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <p className="text-xl font-black">Lição não encontrada</p>
        <p className="mb-5 mt-1 text-sm text-muted-foreground">O endereço pode estar errado ou a lição foi removida.</p>
        <button
          onClick={() => navigate({ to: "/trilhas" })}
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar para as trilhas
        </button>
      </div>
    );
  }

  const quizzes = normalizeQuiz(licao.quiz);
  const quiz = quizzes[quizIndex] ?? null;
  const isLastQuiz = quizIndex >= quizzes.length - 1;
  const exercise = exerciseForLesson(licao as any);
  const cor = (licao.trilhas as any)?.cor || "#a855f7";
  const concluida = jaFeita || xpConcedido;

  async function concederXp() {
    if (xpConcedido || !licao) return;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const { data, error } = await supabase.rpc("conceder_xp", {
      _atividade_tipo: "licao_completa",
      _atividade_ref: licaoId,
      _xp: licao.xp_recompensa,
      _client_tz: tz,
    });
    if (error) { toast.error(error.message); return; }
    const row = data?.[0];
    setXpConcedido(true);
    if (row) {
      setXpGanho(row.xp_ganho);
      if (row.xp_ganho > 0) {
        setShowXpBurst(true);
        setTimeout(() => setShowXpBurst(false), 1500);
      }
      if (row.subiu_nivel) toast.success(`🚀 Nível ${row.nivel_novo}!`, { duration: 4000 });
      qc.invalidateQueries({ queryKey: ["profile"] });
      qc.invalidateQueries({ queryKey: ["xp_events"] });
      qc.invalidateQueries({ queryKey: ["licao_feita"] });
    }
  }

  function checarResposta() {
    if (selected === null || !quiz) return;
    const ok = selected === quiz.resposta;
    setAcertou(ok);
    if (!ok) {
      setVidas((v) => Math.max(0, v - 1));
      return;
    }
    if (!isLastQuiz) {
      // Revela o acerto; o botão Continuar avança para a próxima pergunta.
      return;
    }
    void concederXp();
  }

  function avancarQuiz() {
    setQuizIndex((i) => i + 1);
    setSelected(null);
    setAcertou(null);
  }

  async function enviarComentario() {
    const txt = comentarioTxt.trim();
    if (!txt || enviandoComentario) return;
    setEnviandoComentario(true);
    const { error } = await (supabase as any).from("comentarios_licao").insert({
      user_id: userId,
      licao_id: licaoId,
      conteudo: txt,
      username: meuPerfil?.username ?? "aluno",
      display_name: meuPerfil?.display_name ?? meuPerfil?.username ?? "Aluno",
    });
    setEnviandoComentario(false);
    if (error) {
      toast.error("Não foi possível comentar agora.");
      return;
    }
    setComentarioTxt("");
    qc.invalidateQueries({ queryKey: ["comentarios", licaoId] });
  }

  async function apagarComentario(id: string) {
    const { error } = await (supabase as any).from("comentarios_licao").delete().eq("id", id).eq("user_id", userId);
    if (error) {
      toast.error("Não foi possível apagar o comentário.");
      return;
    }
    qc.invalidateQueries({ queryKey: ["comentarios", licaoId] });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-10">
      <button
        onClick={() => navigate({ to: "/trilha/$slug", params: { slug: trilhaSlug } })}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground transition hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Voltar para trilha
      </button>

      {/* Barra de status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-primary/15 px-2.5 py-1 text-[11px] font-bold text-primary">
            {nivelDaLicao(licao.ordem)}
          </span>
          <span
            className="rounded-full px-2.5 py-1 text-[11px] font-bold"
            style={{ background: `${cor}22`, color: cor }}
          >
            {(licao.trilhas as any)?.titulo}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-warning/15 px-2.5 py-1 text-[11px] font-bold text-warning">
            <Zap className="h-3 w-3" /> {licao.xp_recompensa} XP
          </span>
          {concluida && (
            <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-1 text-[11px] font-bold text-success">
              <CircleCheck className="h-3 w-3" /> Concluída
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {Array.from({ length: VIDAS_MAX }).map((_, i) => (
            <Heart
              key={i}
              className={`h-4 w-4 ${i < vidas ? "fill-destructive text-destructive" : "text-muted-foreground/40"}`}
            />
          ))}
        </div>
      </div>

      <h1 className="text-3xl font-black tracking-tight">{licao.titulo}</h1>

      {/* Conteúdo teórico */}
      <Card className="animate-fade-in p-6">
        <div
          className="prose prose-invert prose-lg max-w-none text-[17px] leading-8
            prose-headings:font-black prose-headings:text-foreground prose-headings:tracking-tight
            prose-h1:text-4xl prose-h2:text-3xl prose-h3:text-2xl prose-h4:text-xl
            prose-h1:mb-8 prose-h1:mt-4 prose-h2:mt-16 prose-h2:mb-8 prose-h3:mt-14 prose-h3:mb-6 prose-h4:mt-10 prose-h4:mb-5
            prose-p:my-8 prose-p:font-semibold
            prose-ul:my-10 prose-ul:space-y-6 prose-ol:my-10 prose-ol:space-y-6
            prose-li:my-5 prose-li:text-[19px] prose-li:leading-9 prose-li:font-semibold
            prose-code:rounded prose-code:bg-secondary/70 prose-code:px-1.5
            prose-code:py-0.5 prose-code:text-success prose-code:before:content-none prose-code:after:content-none
            prose-pre:rounded-xl prose-pre:border prose-pre:border-border prose-pre:bg-background prose-pre:p-4
            prose-strong:text-foreground prose-strong:font-black prose-strong:text-[20px] prose-li:marker:text-success
            [&_li>b]:block [&_li>b]:text-[20px] [&_li>b]:font-black [&_li>b]:mb-1.5"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(licao.conteudo_teorico || "") }}
        />

      </Card>

      {/* Editor de código — execução real em iframe sandbox */}
      <div>
        <h2 className="mb-3 text-xl font-black">Mão no código</h2>
        <Card className="overflow-hidden p-0">
          <CodeExecutor
            key={licao.id}
            language={exercise.language}
            fileName={exercise.fileName}
            initialCode={exercise.starterCode}
            expectedOutput={exercise.expectedOutput}
            expectedContains={exercise.expectedContains}
            mission={exercise.mission}
            onVerified={() => void concederXp()}
          />
        </Card>
      </div>

      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Seu código roda num ambiente isolado, sem acesso a esta página. Completar a missão ou acertar o quiz
        concede o XP da aula — uma vez só. Errar no quiz custa um coração.
      </p>

      {licao.slug === "branches" && (
        <div>
          <h2 className="mb-3 text-xl font-black">Simulador: branches e merge</h2>
          <Card className="overflow-hidden p-0">
            <GitSimulator onCompleted={() => void concederXp()} />
          </Card>
          <p className="mt-2 text-xs text-muted-foreground">
            Complete o fluxo no simulador (branch → commit → merge) para ganhar o XP desta aula também.
          </p>
        </div>
      )}

      {licao.slug === "apis-rest-conceitos" && (
        <div>
          <h2 className="mb-3 text-xl font-black">Simulador: requisições de API</h2>
          <Card className="overflow-hidden p-0">
            <ApiSimulator onCompleted={() => void concederXp()} />
          </Card>
          <p className="mt-2 text-xs text-muted-foreground">
            Complete o fluxo no simulador (GET lista → POST → GET item) para ganhar o XP desta aula também.
          </p>
        </div>
      )}

      {licao.slug === "ci-cd-pipeline" && (
        <div>
          <h2 className="mb-3 text-xl font-black">Simulador: pipeline CI/CD</h2>
          <Card className="overflow-hidden p-0">
            <CiSimulator onCompleted={() => void concederXp()} />
          </Card>
          <p className="mt-2 text-xs text-muted-foreground">Rode o pipeline até o deploy para ganhar o XP desta aula também.</p>
        </div>
      )}

      {licao.slug === "docker-e-containers" && (
        <div>
          <h2 className="mb-3 text-xl font-black">Lab: complete o Docker Compose</h2>
          <Card className="overflow-hidden p-0">
            <DockerLab onCompleted={() => void concederXp()} />
          </Card>
          <p className="mt-2 text-xs text-muted-foreground">Valide o compose com os 4 itens para ganhar o XP desta aula também.</p>
        </div>
      )}

      {licao.slug === "figma-a-assets" && (
        <div>
          <h2 className="mb-3 text-xl font-black">Lab: leitura de protótipo</h2>
          <Card className="overflow-hidden p-0">
            <FigmaLab onCompleted={() => void concederXp()} />
          </Card>
          <p className="mt-2 text-xs text-muted-foreground">Identifique os elementos e extraia a especificação para ganhar o XP desta aula também.</p>
        </div>
      )}

      {licao.slug === "design-systems" && (
        <div>
          <h2 className="mb-3 text-xl font-black">Playground: variantes do Design System</h2>
          <Card className="overflow-hidden p-0">
            <DesignSystemLab onCompleted={() => void concederXp()} />
          </Card>
          <p className="mt-2 text-xs text-muted-foreground">Acerte os 3 cenários para ganhar o XP desta aula também.</p>
        </div>
      )}

      {/* Quiz */}
      {quiz && (
        <Card className={`p-6 ${acertou === false ? "animate-shake border-destructive/50" : ""}`}>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Pergunta {quizIndex + 1} de {quizzes.length}
          </p>
          <h2 className="mb-5 text-xl font-bold">{quiz.pergunta}</h2>
          <div className="space-y-3">
            {quiz.opcoes.map((opt, i) => {
              const isPick = selected === i;
              const revealed = acertou !== null;
              const isCorrect = i === quiz.resposta;
              let cls = "border-border bg-secondary/50 hover:border-primary/50";
              if (revealed) {
                if (isCorrect) cls = "border-success bg-success/15 text-success glow-success";
                else if (isPick) cls = "border-destructive bg-destructive/15 text-destructive";
                else cls = "border-border bg-secondary/30 opacity-60";
              } else if (isPick) {
                cls = "border-primary bg-primary/15";
              }
              return (
                <button
                  key={i}
                  disabled={revealed}
                  onClick={() => setSelected(i)}
                  className={`w-full rounded-xl border-2 px-4 py-3 text-left text-sm font-medium transition ${cls}`}
                >
                  <span className="mr-3 inline-grid h-6 w-6 place-items-center rounded-md border border-current text-xs font-black">
                    {String.fromCharCode(65 + i)}
                  </span>
                  {opt}
                  {revealed && isCorrect && <CheckCircle2 className="ml-2 inline h-4 w-4" />}
                  {revealed && isPick && !isCorrect && <XCircle className="ml-2 inline h-4 w-4" />}
                </button>
              );
            })}
          </div>

          {acertou === null ? (
            <Button
              disabled={selected === null}
              onClick={checarResposta}
              className="mt-6 w-full bg-gradient-primary font-bold disabled:opacity-40"
            >
              Confirmar
            </Button>
          ) : (
            <div className="mt-6 space-y-3">
              <div className={`rounded-xl p-4 text-center font-bold ${acertou ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
                {acertou ? (
                  isLastQuiz ? (
                    <>🎉 Mandou bem! <span className="ml-2 inline-flex items-center gap-1"><Zap className="h-4 w-4" /> +{xpGanho} XP</span></>
                  ) : (
                    <>🎉 Isso aí! Próxima pergunta quando você estiver pronto.</>
                  )
                ) : (
                  <>Quase! A resposta certa é <b>{String.fromCharCode(65 + quiz.resposta)}</b>.</>
                )}
              </div>
              {acertou && quiz.explicacao && (
                <p className="rounded-xl bg-secondary/40 p-4 text-sm text-muted-foreground">{quiz.explicacao}</p>
              )}
              <Button
                onClick={() => {
                  if (acertou && !isLastQuiz) avancarQuiz();
                  else if (acertou) navigate({ to: "/trilha/$slug", params: { slug: trilhaSlug } });
                  else { setSelected(null); setAcertou(null); }
                }}
                className={`w-full font-bold ${acertou ? "bg-success text-success-foreground" : "bg-primary"}`}
              >
                {acertou ? "Continuar" : "Tentar de novo"}
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* Discussão */}
      <Card className="p-6">
        <h3 className="mb-4 flex items-center gap-2 font-black text-success">
          <MessageSquare className="h-4 w-4" /> Discussão ({comentarios?.length ?? 0})
        </h3>
        {comentariosError ? (
          <p className="text-sm text-muted-foreground">A discussão desta aula fica disponível em breve.</p>
        ) : (
          <>
            <div className="relative">
              <textarea
                value={comentarioTxt}
                onChange={(e) => setComentarioTxt(e.target.value)}
                maxLength={500}
                placeholder="Compartilhe uma solução alternativa, otimização ou tire uma dúvida..."
                className="min-h-[64px] w-full resize-none rounded-xl border border-border bg-secondary/40 p-3 pr-14 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/50"
              />
              <button
                type="button"
                onClick={enviarComentario}
                disabled={!comentarioTxt.trim() || enviandoComentario}
                aria-label="Enviar comentário"
                className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-lg bg-success/20 text-success transition hover:bg-success/30 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {comentariosLoading && <p className="text-center text-sm text-muted-foreground">Carregando comentários…</p>}
              {!comentariosLoading && (comentarios?.length ?? 0) === 0 && (
                <p className="text-center text-sm text-muted-foreground">Seja o primeiro a discutir esta aula!</p>
              )}
              {comentarios?.map((c) => (
                <div key={c.id} className="border-t border-border/60 pt-3">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">
                      {c.display_name || c.username || "Aluno"}{" "}
                      <span className="font-normal text-muted-foreground">
                        ·{" "}
                        {new Date(c.created_at).toLocaleString("pt-BR", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </p>
                    {c.user_id === userId && (
                      <button
                        type="button"
                        onClick={() => apagarComentario(c.id)}
                        aria-label="Apagar comentário"
                        className="text-muted-foreground transition hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{c.conteudo}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      {showXpBurst && (
        <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center">
          <div className="animate-xp-pop text-6xl font-black text-gradient-primary">+{xpGanho} XP</div>
        </div>
      )}
      {nivelSubiu && showXpBurst && (
        <div className="pointer-events-none fixed inset-x-0 top-1/3 z-50 grid place-items-center">
          <div className="animate-level-flash rounded-2xl border-2 border-primary bg-card px-6 py-3 text-lg font-black text-primary">
            <Flame className="mr-2 inline h-5 w-5" /> LEVEL UP!
          </div>
        </div>
      )}
    </div>
  );
}
