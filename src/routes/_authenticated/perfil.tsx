import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Flame, Zap, Trophy, Calendar, Crown } from "lucide-react";

export const Route = createFileRoute("/_authenticated/perfil")({
  head: () => ({ meta: [{ title: "Perfil — NerdQuest" }] }),
  component: PerfilPage,
});

function xpParaNivel(nivel: number) {
  return Math.floor(100 * Math.pow(1.5, Math.max(nivel, 1) - 1));
}

function xpAcumulado(nivel: number) {
  let total = 0;
  for (let i = 1; i < nivel; i++) total += xpParaNivel(i);
  return total;
}

function PerfilPage() {
  const { userId } = Route.useRouteContext();

  const { data: profile, isLoading: perfilLoading } = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => (await supabase.from("profiles").select("*").eq("id", userId).maybeSingle()).data,
  });

  const { data: ranking } = useQuery({
    queryKey: ["ranking"],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("id, username, display_name, xp_total, nivel").order("xp_total", { ascending: false }).limit(10);
      return data ?? [];
    },
  });

  if (perfilLoading) return <p className="py-10 text-center text-muted-foreground">Carregando perfil…</p>;
  if (!profile)
    return (
      <Card className="p-6 text-center">
        <p className="font-bold">Perfil não encontrado</p>
        <p className="mt-1 text-sm text-muted-foreground">Tente sair e entrar novamente. Se persistir, fale com a equipe.</p>
      </Card>
    );

  const xpBase = xpAcumulado(profile.nivel);
  const xpNoNivel = profile.xp_total - xpBase;
  const xpNeed = xpParaNivel(profile.nivel);
  const pct = Math.min(100, (xpNoNivel / xpNeed) * 100);

  const trialActive = profile.tier === "trial" && new Date(profile.trial_ends_at) > new Date();
  const tierLabel = profile.tier === "premium" ? "Premium" : trialActive ? "Trial" : "Free";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card className="overflow-hidden">
        <div className="h-24 bg-gradient-primary" />
        <div className="-mt-12 p-6">
          <div className="mb-3 grid h-24 w-24 place-items-center rounded-full border-4 border-background bg-card text-4xl font-black text-primary">
            {(profile.display_name || profile.username)[0].toUpperCase()}
          </div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black">{profile.display_name || profile.username}</h1>
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
              profile.tier === "premium" ? "bg-warning/20 text-warning" :
              trialActive ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
            }`}>
              {tierLabel === "Premium" && <Crown className="mr-1 inline h-3 w-3" />}
              {tierLabel}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">@{profile.username}</p>

          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-bold">Nível {profile.nivel}</span>
              <span className="text-muted-foreground">{xpNoNivel}/{xpNeed} XP</span>
            </div>
            <Progress value={pct} className="h-2" />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-3">
        <StatCard icon={Zap}    label="XP Total" value={profile.xp_total} color="text-primary" />
        <StatCard icon={Flame}  label="Streak"   value={profile.streak_atual} color="text-warning" />
        <StatCard icon={Trophy} label="Recorde"  value={profile.streak_maximo} color="text-success" />
      </div>

      <Card className="p-5">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-black">
          <Trophy className="h-5 w-5 text-warning" /> Ranking global — Top 10
        </h2>
        <div className="space-y-2">
          {ranking?.map((u, i) => (
            <div key={u.id} className={`flex items-center gap-3 rounded-lg px-3 py-2 ${u.id === userId ? "bg-primary/10 ring-1 ring-primary/40" : ""}`}>
              <span className={`w-6 text-center font-black ${i === 0 ? "text-warning" : i === 1 ? "text-muted-foreground" : i === 2 ? "text-electric" : ""}`}>
                {i + 1}
              </span>
              <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-primary text-xs font-black text-primary-foreground">
                {(u.display_name || u.username)[0].toUpperCase()}
              </div>
              <div className="flex-1 text-sm">
                <p className="font-bold">{u.display_name || u.username}</p>
                <p className="text-xs text-muted-foreground">Nv {u.nivel}</p>
              </div>
              <span className="text-sm font-black text-primary">{u.xp_total} XP</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: any) {
  return (
    <Card className="p-4 text-center">
      <Icon className={`mx-auto mb-1 h-5 w-5 ${color}`} />
      <p className={`text-2xl font-black ${color}`}>{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </Card>
  );
}
