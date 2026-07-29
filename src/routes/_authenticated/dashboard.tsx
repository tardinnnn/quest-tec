import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Lock, CheckCircle2, Play, Flame } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Trilhas — NerdQuest" },
      { name: "description", content: "Escolha uma trilha e continue sua jornada de aprendizado." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { userId } = Route.useRouteContext();

  const { data: trilhas } = useQuery({
    queryKey: ["trilhas"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("trilhas")
        .select("*, licoes(id, slug, titulo, ordem, xp_recompensa, requer_premium)")
        .eq("ativo", true)
        .order("ordem");
      if (error) throw error;
      return data;
    },
  });

  const { data: completos } = useQuery({
    queryKey: ["xp_events", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("xp_events")
        .select("atividade_ref")
        .eq("user_id", userId)
        .eq("atividade_tipo", "licao_completa");
      if (error) throw error;
      return new Set((data ?? []).map(d => d.atividade_ref));
    },
  });

  const { data: profile } = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => (await supabase.from("profiles").select("*").eq("id", userId).maybeSingle()).data,
  });

  const podePremium = profile?.tier === "premium" ||
    (profile?.tier === "trial" && profile?.trial_ends_at && new Date(profile.trial_ends_at) > new Date());

  return (
    <div className="space-y-6">
      {/* Header saudação */}
      <div className="animate-fade-in">
        <h1 className="text-3xl font-black">Olá, {profile?.display_name || profile?.username || "dev"} 👋</h1>
        <p className="text-muted-foreground">Continue de onde parou e mantenha seu streak.</p>
      </div>

      {/* Streak card */}
      <Card className="border-warning/30 bg-gradient-to-br from-warning/20 via-card to-card p-5">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-warning/30 text-warning">
            <Flame className="h-7 w-7" />
          </div>
          <div className="flex-1">
            <p className="text-2xl font-black">{profile?.streak_atual ?? 0} dia{(profile?.streak_atual ?? 0) !== 1 ? "s" : ""}</p>
            <p className="text-sm text-muted-foreground">Seu streak — não deixe cair hoje!</p>
          </div>
          <div className="text-right text-xs text-muted-foreground">
            <p>Recorde</p>
            <p className="text-lg font-bold text-foreground">{profile?.streak_maximo ?? 0}</p>
          </div>
        </div>
      </Card>

      {/* Trilhas */}
      <div className="space-y-8">
        {trilhas?.map((t: any) => {
          const licoes = (t.licoes ?? []).sort((a: any, b: any) => a.ordem - b.ordem);
          const feitas = licoes.filter((l: any) => completos?.has(l.id)).length;
          const pct = licoes.length ? (feitas / licoes.length) * 100 : 0;
          return (
            <section key={t.id} className="animate-fade-in">
              <div className="mb-3 flex items-end justify-between">
                <div>
                  <h2 className="text-xl font-black" style={{ color: t.cor }}>{t.titulo}</h2>
                  <p className="text-sm text-muted-foreground">{t.descricao}</p>
                </div>
                <span className="text-xs font-semibold text-muted-foreground">{feitas}/{licoes.length}</span>
              </div>
              <Progress value={pct} className="mb-4 h-2" />
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {licoes.map((l: any, i: number) => {
                  const done = completos?.has(l.id);
                  const bloqueado = l.requer_premium && !podePremium;
                  const anteriorFeita = i === 0 || completos?.has(licoes[i-1].id);
                  const inativo = !done && !anteriorFeita;
                  return (
                    <LessonCard
                      key={l.id}
                      trilhaSlug={t.slug}
                      licaoId={l.id}
                      titulo={l.titulo}
                      xp={l.xp_recompensa}
                      cor={t.cor}
                      state={bloqueado ? "premium" : done ? "done" : inativo ? "locked" : "open"}
                    />
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function LessonCard({ trilhaSlug, licaoId, titulo, xp, cor, state }: {
  trilhaSlug: string; licaoId: string; titulo: string; xp: number; cor: string;
  state: "open" | "done" | "locked" | "premium";
}) {
  const disabled = state === "locked" || state === "premium";
  const Icon = state === "done" ? CheckCircle2 : state === "premium" ? Lock : state === "locked" ? Lock : Play;
  const body = (
    <Card className={`group relative overflow-hidden p-4 transition ${
      disabled ? "opacity-60" : "hover:-translate-y-0.5 hover:border-primary/50 hover:glow-primary cursor-pointer"
    } ${state === "done" ? "border-success/40 bg-success/5" : ""}`}>
      <div className="flex items-start gap-3">
        <div
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl font-black text-primary-foreground"
          style={{ background: state === "done" ? "var(--color-success)" : cor }}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <p className="font-bold">{titulo}</p>
          <p className="text-xs text-muted-foreground">
            {state === "premium" ? "Precisa de Premium" :
             state === "locked" ? "Complete a lição anterior" :
             state === "done"   ? "Concluída" : `+${xp} XP`}
          </p>
        </div>
      </div>
    </Card>
  );
  if (disabled) return body;
  return <Link to="/licao/$trilha/$licao" params={{ trilha: trilhaSlug, licao: licaoId }}>{body}</Link>;
}
