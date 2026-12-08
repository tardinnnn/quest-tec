import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Flame, BookOpen, ArrowRight, Award, Rocket, Trophy } from "lucide-react";
import { Card } from "@/components/ui/card";
import { TrilhaCard } from "@/components/trilha-ui";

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
        .select("*")
        .eq("ativo", true)
        .order("ordem");
      if (error) throw error;
      return data;
    },
  });

  const { data: profile } = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => (await supabase.from("profiles").select("*").eq("id", userId).maybeSingle()).data,
  });

  return (
    <div className="space-y-6">
      <div className="animate-fade-in">
        <h1 className="text-3xl font-black">Olá, {profile?.display_name || profile?.username || "dev"} 👋</h1>
        <p className="text-muted-foreground">Continue de onde parou e mantenha seu streak.</p>
      </div>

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

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { to: "/projeto" as const, icon: Rocket, titulo: "Projeto Final", desc: "Junte tudo num MVP ponta a ponta e emita o certificado." },
          { to: "/ranking" as const, icon: Trophy, titulo: "Ranking semanal", desc: "Quem ganhou mais XP nos últimos 7 dias?" },
          { to: "/perfil" as const, icon: Award, titulo: "Certificados", desc: "Conclua uma trilha inteira e emita seu certificado." },
        ].map(({ to, icon: Icon, titulo, desc }) => (
          <Link key={to} to={to} className="group block">
            <Card className="h-full p-4 transition group-hover:-translate-y-0.5 group-hover:border-primary/50">
              <div className="mb-2 grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <p className="font-black">{titulo}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{desc}</p>
            </Card>
          </Link>
        ))}
      </section>

      <section className="animate-fade-in">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xl font-black">
            <BookOpen className="h-5 w-5 text-success" /> Suas Trilhas
          </h2>
          <Link to="/trilhas" className="flex items-center gap-1 text-sm font-semibold text-success hover:underline">
            Ver todas <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {trilhas?.slice(0, 4).map((t: any) => <TrilhaCard key={t.id} trilha={t} />)}
        </div>
      </section>
    </div>
  );
}
