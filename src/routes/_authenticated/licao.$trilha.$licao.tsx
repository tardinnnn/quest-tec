import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Sparkles, X, CheckCircle2, XCircle, Zap, Flame } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/licao/$trilha/$licao")({
  head: () => ({ meta: [{ title: "Lição — NerdQuest" }] }),
  component: LicaoPage,
});

type Quiz = { pergunta: string; opcoes: string[]; resposta: number };

function LicaoPage() {
  const { licao: licaoId } = Route.useParams();
  const { userId } = Route.useRouteContext();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: licao, isLoading } = useQuery({
    queryKey: ["licao", licaoId],
    queryFn: async () => {
      const { data, error } = await supabase.from("licoes").select("*, trilhas(titulo, cor, slug)").eq("id", licaoId).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const [step, setStep] = useState<"teoria" | "quiz" | "resultado">("teoria");
  const [selected, setSelected] = useState<number | null>(null);
  const [acertou, setAcertou] = useState<boolean | null>(null);
  const [xpGanho, setXpGanho] = useState(0);
  const [nivelSubiu, setNivelSubiu] = useState(false);
  const [showXpBurst, setShowXpBurst] = useState(false);

  useEffect(() => { setStep("teoria"); setSelected(null); setAcertou(null); setXpGanho(0); }, [licaoId]);

  if (isLoading || !licao) {
    return <div className="grid min-h-[50vh] place-items-center text-muted-foreground">Carregando lição…</div>;
  }
  const quiz = licao.quiz as Quiz | null;

  async function checarResposta() {
    if (selected === null || !quiz || !licao) return;
    const ok = selected === quiz.resposta;
    setAcertou(ok);
    if (ok) {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const { data, error } = await supabase.rpc("conceder_xp", {
        _atividade_tipo: "licao_completa",
        _atividade_ref: licaoId,
        _xp: licao.xp_recompensa,
        _client_tz: tz,
      });
      if (error) { toast.error(error.message); return; }
      const row = data?.[0];
      if (row) {
        setXpGanho(row.xp_ganho);
        setNivelSubiu(row.subiu_nivel);
        setShowXpBurst(true);
        setTimeout(() => setShowXpBurst(false), 1500);
        if (row.subiu_nivel) toast.success(`🚀 Nível ${row.nivel_novo}!`, { duration: 4000 });
        qc.invalidateQueries({ queryKey: ["profile"] });
        qc.invalidateQueries({ queryKey: ["xp_events"] });
      }
    }
  }

  function continuar() {
    if (acertou) navigate({ to: "/dashboard" });
    else { setSelected(null); setAcertou(null); }
  }

  const cor = (licao.trilhas as any)?.cor || "#a855f7";

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate({ to: "/dashboard" })}>
          <ArrowLeft className="mr-1 h-4 w-4" /> Trilhas
        </Button>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-semibold" style={{ color: cor }}>{(licao.trilhas as any)?.titulo}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={() => navigate({ to: "/dashboard" })}><X className="h-4 w-4" /></Button>
      </div>

      <Progress value={step === "teoria" ? 33 : step === "quiz" ? 66 : 100} className="mb-6 h-2" />

      {step === "teoria" && (
        <Card className="animate-fade-in p-6">
          <div className="mb-4 flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-xl text-primary-foreground font-black" style={{ background: cor }}>
              <Sparkles className="h-5 w-5" />
            </span>
            <h1 className="text-2xl font-black">{licao.titulo}</h1>
          </div>
          <div
            className="prose prose-invert prose-sm max-w-none rounded-lg bg-secondary/50 p-4 text-base leading-relaxed"
            dangerouslySetInnerHTML={{ __html: licao.conteudo_teorico || "" }}
          />
          <Button onClick={() => setStep("quiz")} className="mt-6 w-full bg-gradient-primary font-bold">
            Bora praticar
          </Button>
        </Card>
      )}

      {step === "quiz" && quiz && (
        <Card className={`p-6 animate-fade-in ${acertou === false ? "animate-shake border-destructive/50" : ""}`}>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pergunta</p>
          <h2 className="mb-6 text-xl font-bold">{quiz.pergunta}</h2>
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
            <Button disabled={selected === null} onClick={checarResposta}
              className="mt-6 w-full bg-gradient-primary font-bold disabled:opacity-40">
              Confirmar
            </Button>
          ) : (
            <div className="mt-6 space-y-3">
              <div className={`rounded-xl p-4 text-center font-bold ${acertou ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
                {acertou ? (
                  <>🎉 Mandou bem! <span className="ml-2 inline-flex items-center gap-1"><Zap className="h-4 w-4" /> +{xpGanho} XP</span></>
                ) : (
                  <>Quase! A resposta certa é <b>{String.fromCharCode(65 + quiz.resposta)}</b>.</>
                )}
              </div>
              <Button onClick={continuar} className={`w-full font-bold ${acertou ? "bg-success text-success-foreground" : "bg-primary"}`}>
                {acertou ? "Continuar" : "Tentar de novo"}
              </Button>
            </div>
          )}

          {/* XP burst */}
          {showXpBurst && (
            <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center">
              <div className="animate-xp-pop text-6xl font-black text-gradient-primary">
                +{xpGanho} XP
              </div>
            </div>
          )}
          {nivelSubiu && showXpBurst && (
            <div className="pointer-events-none fixed inset-x-0 top-1/3 z-50 grid place-items-center">
              <div className="animate-level-flash rounded-2xl border-2 border-primary bg-card px-6 py-3 text-lg font-black text-primary">
                <Flame className="mr-2 inline h-5 w-5" /> LEVEL UP!
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
