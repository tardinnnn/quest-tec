import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Award } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { LicaoRow, TrilhaIconTile } from "@/components/trilha-ui";

export const Route = createFileRoute("/_authenticated/trilha/$slug")({
  head: () => ({
    meta: [
      { title: "Trilha — NerdQuest" },
      { name: "description", content: "Acompanhe as lições da trilha e ganhe XP a cada aula concluída." },
    ],
  }),
  component: TrilhaPage,
});

function TrilhaPage() {
  const { slug } = Route.useParams();
  const { userId } = Route.useRouteContext();

  const { data: trilha, isLoading: trilhaLoading, isError: trilhaError } = useQuery({
    queryKey: ["trilha", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("trilhas")
        .select("*, licoes(id, slug, titulo, ordem, xp_recompensa, requer_premium)")
        .eq("slug", slug)
        .maybeSingle();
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
      return new Set((data ?? []).map((d) => d.atividade_ref));
    },
  });

  const { data: profile } = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => (await supabase.from("profiles").select("*").eq("id", userId).maybeSingle()).data,
  });

  if (trilhaLoading) return <p className="py-10 text-center text-muted-foreground">Carregando trilha…</p>;
  if (trilhaError || !trilha)
    return (
      <Card className="p-6 text-center">
        <p className="font-black">Trilha não encontrada</p>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">O endereço pode estar errado ou a trilha foi desativada.</p>
        <Link to="/trilhas" className="inline-flex items-center gap-1 text-sm font-semibold text-success hover:underline">
          <ArrowLeft className="h-4 w-4" /> Voltar para as trilhas
        </Link>
      </Card>
    );

  const podePremium =
    profile?.tier === "premium" ||
    (profile?.tier === "trial" && profile?.trial_ends_at && new Date(profile.trial_ends_at) > new Date());

  const licoes = ((trilha as any).licoes ?? []).slice().sort((a: any, b: any) => a.ordem - b.ordem);
  const feitas = licoes.filter((l: any) => completos?.has(l.id)).length;
  const pct = licoes.length ? (feitas / licoes.length) * 100 : 0;

  return (
    <div className="space-y-5">
      <Link to="/trilhas" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> Voltar para trilhas
      </Link>

      <Card className="p-5" style={{ borderColor: `${trilha.cor}55` }}>
        <div className="flex items-start gap-4">
          <TrilhaIconTile cor={trilha.cor} icone={trilha.icone} size="lg" />
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-black">{trilha.titulo}</h1>
            <p className="text-sm text-muted-foreground">{trilha.descricao}</p>
          </div>
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-bold text-muted-foreground">
            {feitas}/{licoes.length}
          </span>
        </div>
        <Progress value={pct} className="mt-4 h-2" />
      </Card>

      {licoes.length > 0 && pct === 100 && (
        <Card className="flex flex-wrap items-center gap-3 border-success/40 bg-success/10 p-4">
          <Award className="h-6 w-6 shrink-0 text-success" />
          <p className="min-w-[200px] flex-1 text-sm font-bold text-success">
            Trilha concluída! Emita seu certificado com código verificável no perfil.
          </p>
          <Link to="/perfil" className="rounded-lg bg-success px-3 py-2 text-sm font-black text-success-foreground hover:bg-success/90">
            Emitir certificado
          </Link>
        </Card>
      )}

      <div className="space-y-3">
        {licoes.map((l: any, i: number) => {
          const done = completos?.has(l.id);
          const bloqueado = l.requer_premium && !podePremium;
          const anteriorFeita = i === 0 || completos?.has(licoes[i - 1].id);
          return (
            <LicaoRow
              key={l.id}
              trilhaSlug={trilha.slug}
              trilhaTitulo={trilha.titulo}
              licao={l}
              index={i}
              state={done ? "done" : bloqueado ? "premium" : !anteriorFeita ? "locked" : "open"}
            />
          );
        })}
      </div>
    </div>
  );
}
