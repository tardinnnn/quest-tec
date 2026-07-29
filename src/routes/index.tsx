import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Sparkles, Zap, Flame, Trophy, Code2, Users } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NerdQuest — Aprenda tecnologia jogando" },
      { name: "description", content: "Plataforma gamificada para aprender Python, JavaScript e lógica. 7 dias grátis. Ganhe XP, suba de nível e mantenha seu streak." },
      { property: "og:title", content: "NerdQuest — Aprenda tecnologia jogando" },
      { property: "og:description", content: "Trilhas curtas, XP, streaks e comunidade. Comece grátis por 7 dias." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link to="/" className="flex items-center gap-2 text-xl font-black tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-primary glow-primary">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </span>
          <span>Nerd<span className="text-gradient-primary">Quest</span></span>
        </Link>
        <nav className="flex items-center gap-3">
          <Link to="/auth"><Button variant="ghost">Entrar</Button></Link>
          <Link to="/auth" search={{ mode: "signup" as const }}>
            <Button className="bg-gradient-primary glow-primary">Começar grátis</Button>
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-24">
        {/* HERO */}
        <section className="grid gap-10 py-16 md:grid-cols-2 md:py-24">
          <div className="flex flex-col justify-center animate-fade-in">
            <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Zap className="h-3 w-3" /> 7 dias grátis, sem cartão
            </span>
            <h1 className="text-5xl font-black leading-[1.05] tracking-tight md:text-6xl">
              Aprenda <span className="text-gradient-primary">tecnologia</span><br />
              como quem joga.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">
              Trilhas de Python, JavaScript e lógica em micro-lições.
              Ganhe XP, mantenha o streak, suba no ranking e code de verdade num editor com sandbox seguro.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/auth" search={{ mode: "signup" as const }}>
                <Button size="lg" className="bg-gradient-primary glow-primary text-base font-bold">
                  <Sparkles className="mr-2 h-4 w-4" /> Começar minha jornada
                </Button>
              </Link>
              <Link to="/auth">
                <Button size="lg" variant="outline" className="text-base">Já tenho conta</Button>
              </Link>
            </div>
            <div className="mt-8 flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><Flame className="h-4 w-4 text-warning" /> Streak diário</div>
              <div className="flex items-center gap-2"><Trophy className="h-4 w-4 text-success" /> XP & níveis</div>
              <div className="flex items-center gap-2"><Users className="h-4 w-4 text-electric" /> Comunidade</div>
            </div>
          </div>

          {/* Card hero animado */}
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 rounded-3xl bg-gradient-primary opacity-30 blur-3xl" aria-hidden />
            <div className="relative w-full max-w-md rounded-3xl border border-primary/30 bg-card/70 p-6 backdrop-blur glow-primary">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/20 text-primary font-black">Py</div>
                  <div>
                    <p className="text-sm font-semibold">Python · Lição 2</p>
                    <p className="text-xs text-muted-foreground">Variáveis</p>
                  </div>
                </div>
                <span className="flex items-center gap-1 rounded-full bg-warning/20 px-2 py-1 text-xs font-bold text-warning">
                  <Flame className="h-3 w-3" /> 7
                </span>
              </div>
              <p className="mb-4 text-sm text-muted-foreground">Como declarar uma variável <code className="rounded bg-secondary px-1">idade</code> valendo 25?</p>
              <div className="space-y-2">
                {["var idade = 25", "let idade = 25", "idade = 25", "int idade = 25;"].map((opt, i) => (
                  <div key={i}
                    className={`rounded-xl border px-4 py-3 text-sm font-medium ${
                      i === 2
                        ? "border-success bg-success/15 text-success glow-success"
                        : "border-border bg-secondary/50"
                    }`}>
                    {opt} {i === 2 && <span className="ml-2 text-xs">✓ +20 XP</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            { icon: Code2,   title: "Code de verdade",  desc: "Editor com sandbox isolado. Escreve, roda, aprende." },
            { icon: Flame,   title: "Streak diário",    desc: "Contagem baseada no seu fuso — sem trapaça." },
            { icon: Trophy,  title: "XP & Níveis",      desc: "Progresso exponencial. Cada lição vale ouro." },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-border bg-card/60 p-6 backdrop-blur transition hover:border-primary/40 hover:bg-card/80">
              <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-primary/15 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mb-1 font-bold">{title}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-border/50 py-6 text-center text-xs text-muted-foreground">
        © NerdQuest · Feito para quem quer virar dev jogando.
      </footer>
    </div>
  );
}
