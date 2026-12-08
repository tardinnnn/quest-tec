import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Flame, Zap, Trophy, Award, Crown } from "lucide-react";
import { toast } from "sonner";
import { gerarCodigoCertificado } from "@/lib/carreiras";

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

type Certificado = {
  id: string;
  slug: string;
  titulo: string;
  codigo: string;
  emitido_em: string;
};

function PerfilPage() {
  const { userId } = Route.useRouteContext();
  const qc = useQueryClient();
  const [emitindoSlug, setEmitindoSlug] = useState<string | null>(null);

  const { data: profile, isLoading: perfilLoading } = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => (await supabase.from("profiles").select("*").eq("id", userId).maybeSingle()).data,
  });

  const { data: trilhasProgresso } = useQuery({
    queryKey: ["trilhas_progresso_cert", userId],
    queryFn: async () => {
      const [trilhasRes, xpRes] = await Promise.all([
        supabase.from("trilhas").select("id, slug, titulo, cor, licoes(id)").eq("ativo", true).order("ordem"),
        supabase.from("xp_events").select("atividade_ref").eq("user_id", userId).eq("atividade_tipo", "licao_completa"),
      ]);
      if (trilhasRes.error) throw trilhasRes.error;
      const feitos = new Set((xpRes.data ?? []).map((d) => d.atividade_ref));
      return (trilhasRes.data ?? []).map((t: any) => {
        const ids: string[] = (t.licoes ?? []).map((l: any) => l.id);
        const feitas = ids.filter((id) => feitos.has(id)).length;
        return {
          id: t.id,
          slug: t.slug,
          titulo: t.titulo,
          cor: t.cor,
          total: ids.length,
          feitas,
          pct: ids.length ? Math.round((feitas / ids.length) * 100) : 0,
        };
      });
    },
  });

  const { data: certificados } = useQuery({
    queryKey: ["certificados", userId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("certificados")
        .select("id, slug, titulo, codigo, emitido_em")
        .eq("user_id", userId)
        .order("emitido_em", { ascending: false });
      if (error) return [] as Certificado[];
      return (data ?? []) as Certificado[];
    },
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

  const certPorSlug = new Map((certificados ?? []).map((c) => [c.slug, c]));

  async function emitirCertificado(trilha: { id: string; slug: string; titulo: string }) {
    if (emitindoSlug) return;
    setEmitindoSlug(trilha.slug);
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    await supabase.rpc("conceder_xp", {
      _atividade_tipo: "certificado_trilha",
      _atividade_ref: trilha.slug,
      _xp: 50,
      _client_tz: tz,
    });
    const codigo = gerarCodigoCertificado();
    const { error } = await (supabase as any).from("certificados").insert({
      user_id: userId,
      trilha_id: trilha.id,
      slug: trilha.slug,
      titulo: trilha.titulo,
      codigo,
    });
    setEmitindoSlug(null);
    if (error) {
      toast.error("Não foi possível emitir o certificado agora.");
      return;
    }
    toast.success("🎓 Certificado emitido! +50 XP");
    qc.invalidateQueries({ queryKey: ["certificados", userId] });
    qc.invalidateQueries({ queryKey: ["profile", userId] });
  }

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

      <Card className="p-5" >
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-black">
            <Award className="h-5 w-5 text-primary" /> Meus certificados
          </h2>
          <span className="rounded-full bg-primary/15 px-2.5 py-1 text-xs font-bold text-primary">
            {certificados?.length ?? 0} emitido{(certificados?.length ?? 0) !== 1 ? "s" : ""}
          </span>
        </div>

        <div className="space-y-3">
          {trilhasProgresso?.map((t) => {
            const cert = certPorSlug.get(t.slug);
            const completa = t.total > 0 && t.pct === 100;
            return (
              <div key={t.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-secondary/20 px-3 py-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-primary-foreground" style={{ background: `linear-gradient(135deg, ${t.cor}, ${t.cor}99)` }}>
                  <Award className="h-4 w-4" />
                </span>
                <div className="min-w-[140px] flex-1">
                  <p className="truncate text-sm font-bold">{t.titulo}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <Progress value={t.pct} className="h-1.5 flex-1" />
                    <span className="text-[11px] font-bold text-muted-foreground">
                      {t.feitas}/{t.total} · {t.pct}%
                    </span>
                  </div>
                </div>
                {cert ? (
                  <span className="rounded-full bg-success/15 px-2.5 py-1 font-mono text-[11px] font-black text-success">
                    {cert.codigo}
                  </span>
                ) : completa ? (
                  <Button
                    size="sm"
                    className="bg-gradient-primary font-bold"
                    onClick={() => void emitirCertificado(t)}
                    disabled={emitindoSlug === t.slug}
                  >
                    {emitindoSlug === t.slug ? "Emitindo…" : "Emitir certificado"}
                  </Button>
                ) : (
                  <Link to="/trilha/$slug" params={{ slug: t.slug }} className="text-xs font-bold text-primary hover:underline">
                    continuar →
                  </Link>
                )}
              </div>
            );
          })}
          {!trilhasProgresso && <p className="text-sm text-muted-foreground">Carregando progresso das trilhas…</p>}
        </div>

        {(certificados?.length ?? 0) > 0 && (
          <div className="mt-4 border-t border-border/60 pt-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Emitidos</p>
            <div className="space-y-1.5">
              {certificados!.map((c) => (
                <p key={c.id} className="flex flex-wrap items-center gap-2 text-sm">
                  <Award className="h-4 w-4 shrink-0 text-success" />
                  <span className="font-semibold">{c.titulo}</span>
                  <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[11px]">{c.codigo}</code>
                  <span className="text-xs text-muted-foreground">
                    {new Date(c.emitido_em).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })}
                  </span>
                </p>
              ))}
            </div>
          </div>
        )}
      </Card>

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
