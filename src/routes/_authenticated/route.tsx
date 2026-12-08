import { createFileRoute, Outlet, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Sparkles, Home, Flame, Users, User, LogOut, Zap, Wand2, Rocket, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    // Sem redirect aqui: redirecionar durante o carregamento do match faz o
    // cliente montar a árvore do /auth sobre o placeholder SSR (hidratação
    // #418). O guard visual fica no AuthedLayout (renderiza null até
    // confirmar a sessão no efeito, igual ao servidor).
    if (typeof window === "undefined") return { userId: "" };
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      // Garante que o perfil exista (usuários criados antes do fluxo automático)
      await (supabase as any).rpc("ensure_profile");
    }
    return { userId: data.session?.user.id ?? "" };
  },
  component: AuthedLayout,
});

function AuthedLayout() {
  const { userId } = Route.useRouteContext();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [ready, setReady] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ["profile", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const { data: roles } = useQuery({
    queryKey: ["roles", userId],
    enabled: !!userId,
    queryFn: async () => (await supabase.from("user_roles").select("role").eq("user_id", userId)).data ?? [],
  });
  const isAdmin = (roles ?? []).some((r: any) => r.role === "admin");

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (!data.session) navigate({ to: "/auth", search: { mode: "signin" }, replace: true });
      else setReady(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) navigate({ to: "/auth", search: { mode: "signin" }, replace: true });
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [navigate]);

  async function handleSignOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const trialActive = profile?.tier === "trial" && profile?.trial_ends_at && new Date(profile.trial_ends_at) > new Date();
  const daysLeft = profile?.trial_ends_at
    ? Math.max(0, Math.ceil((new Date(profile.trial_ends_at).getTime() - Date.now()) / (86400 * 1000)))
    : 0;

  useEffect(() => {
    if (!profile || !ready) return;
    // Rebaixamento automático de tier na UI (o effective_tier no DB é a fonte de verdade)
    if (profile.tier === "trial" && !trialActive) {
      supabase.from("profiles").update({ tier: "free" }).eq("id", userId).then(() => {
        qc.invalidateQueries({ queryKey: ["profile"] });
        toast.info("Seu teste de 7 dias terminou. Alguns recursos ficaram limitados.");
      });
    }
  }, [profile, trialActive, userId, qc, ready]);

  // Igual ao servidor (ssr:false renderiza o fallback) até a sessão ser
  // confirmada no efeito — sem isso, hidratação diverge ou vaza conteúdo logado.
  if (!ready) return null;

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-border/50 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-black">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-primary glow-primary">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </span>
            <span className="hidden sm:inline">Nerd<span className="text-gradient-primary">Quest</span></span>
          </Link>

          <div className="flex items-center gap-2 text-sm">
            <div className="flex items-center gap-1 rounded-full bg-warning/15 px-3 py-1 font-bold text-warning">
              <Flame className="h-4 w-4" /> {profile?.streak_atual ?? 0}
            </div>
            <div className="flex items-center gap-1 rounded-full bg-primary/15 px-3 py-1 font-bold text-primary">
              <Zap className="h-4 w-4" /> {profile?.xp_total ?? 0}
            </div>
            <div className="hidden items-center gap-1 rounded-full bg-success/15 px-3 py-1 font-bold text-success sm:flex">
              Nv {profile?.nivel ?? 1}
            </div>
          </div>

          <div className="flex items-center gap-1">
            {isAdmin && (
              <Link to="/arsenal">
                <Button size="sm" variant="ghost" title="Arsenal"><Wand2 className="h-4 w-4" /></Button>
              </Link>
            )}
            <Link to="/projeto" className="hidden sm:block">
              <Button size="sm" variant="ghost" title="Projeto Final"><Rocket className="h-4 w-4" /></Button>
            </Link>
            <Link to="/ranking" className="hidden sm:block">
              <Button size="sm" variant="ghost" title="Ranking"><Trophy className="h-4 w-4" /></Button>
            </Link>
            <Link to="/perfil"><Button size="sm" variant="ghost"><User className="h-4 w-4" /></Button></Link>

            <Button size="sm" variant="ghost" onClick={handleSignOut}><LogOut className="h-4 w-4" /></Button>
          </div>
        </div>

        {trialActive && daysLeft <= 3 && (
          <div className="border-t border-warning/30 bg-warning/10 py-1 text-center text-xs font-semibold text-warning">
            ⏳ Seu teste grátis termina em {daysLeft} dia{daysLeft !== 1 ? "s" : ""}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>

      {/* Bottom nav mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/50 bg-background/95 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-md justify-around px-4 py-2">
          <NavItem to="/dashboard" icon={Home} label="Trilhas" />
          <NavItem to="/projeto" icon={Rocket} label="Projeto" />
          <NavItem to="/ranking" icon={Trophy} label="Ranking" />
          {isAdmin && <NavItem to="/arsenal" icon={Wand2} label="Arsenal" />}
          <NavItem to="/feed" icon={Users} label="Feed" />
          <NavItem to="/perfil" icon={User} label="Perfil" />

        </div>
      </nav>
    </div>
  );
}

function NavItem({ to, icon: Icon, label }: { to: string; icon: any; label: string }) {
  return (
    <Link to={to} className="flex flex-col items-center gap-0.5 rounded-lg px-4 py-1.5 text-xs text-muted-foreground [&.active]:text-primary">
      <Icon className="h-5 w-5" />
      {label}
    </Link>
  );
}
