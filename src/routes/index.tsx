import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { TrilhaIconTile } from "@/components/trilha-ui";
import { GRUPO_LABEL, grupoDaTrilha } from "@/lib/carreiras";
import {
  Sparkles, Zap, Flame, Trophy, Code2, Users, BookOpen, Hammer, Rocket,
  Compass, ArrowRight, RotateCcw, CheckCircle2,
} from "lucide-react";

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

type AreaNivel = "fundamentos" | "frontend" | "backend" | "mobile";

const RECOMENDACOES: Record<AreaNivel, { titulo: string; desc: string }> = {
  fundamentos: {
    titulo: "Fundamentos & Lógica",
    desc: "Você pensa como programador antes de decorar sintaxe. Comece pela base: algoritmos, estruturas de dados e POO.",
  },
  frontend: {
    titulo: "HTML, CSS & JavaScript",
    desc: "Você quer ver a tela acontecer. Comece pela web: estrutura, estilo, comportamento e seu primeiro site publicado.",
  },
  backend: {
    titulo: "Back-End & Dados",
    desc: "Você curte regras, dados e bastidores. Comece por Python, SQL executável, APIs REST e autenticação.",
  },
  mobile: {
    titulo: "Mobile, UX/UI & Produto",
    desc: "Você pensa no usuário no bolso dele. Comece por Design Thinking, Figma e PWA instalável.",
  },
};

const PERGUNTAS_NIVEL: Array<{ pergunta: string; opcoes: Array<{ texto: string; area: AreaNivel }> }> = [
  {
    pergunta: "O que é um algoritmo?",
    opcoes: [
      { texto: "Uma sequência de passos para resolver um problema", area: "fundamentos" },
      { texto: "O que deixa uma tela bonita e animada", area: "frontend" },
      { texto: "Onde ficam guardados os dados do sistema", area: "backend" },
      { texto: "Um app que roda no celular", area: "mobile" },
    ],
  },
  {
    pergunta: "Qual linguagem o navegador entende nativamente?",
    opcoes: [
      { texto: "Não sei ainda — quero aprender do zero", area: "fundamentos" },
      { texto: "JavaScript", area: "frontend" },
      { texto: "Python", area: "backend" },
      { texto: "Swift", area: "mobile" },
    ],
  },
  {
    pergunta: "Para guardar usuários e pedidos, um sistema usa…",
    opcoes: [
      { texto: "Um fluxograma bem desenhado", area: "fundamentos" },
      { texto: "CSS com cores chamativas", area: "frontend" },
      { texto: "Banco de dados consultado por SQL", area: "backend" },
      { texto: "Cache local no aparelho", area: "mobile" },
    ],
  },
  {
    pergunta: "Seu primeiro projeto seria…",
    opcoes: [
      { texto: "Um programa que resolve um problema passo a passo", area: "fundamentos" },
      { texto: "Uma página web publicada", area: "frontend" },
      { texto: "Uma API que outros sistemas consomem", area: "backend" },
      { texto: "Um app instalável no celular", area: "mobile" },
    ],
  },
];

function Nivelamento() {
  const [passo, setPasso] = useState(0);
  const [pontos, setPontos] = useState<Record<AreaNivel, number>>({
    fundamentos: 0,
    frontend: 0,
    backend: 0,
    mobile: 0,
  });

  const finalizado = passo >= PERGUNTAS_NIVEL.length;
  const recomendada = (Object.entries(pontos).sort((a, b) => b[1] - a[1])[0]?.[0] ??
    "fundamentos") as AreaNivel;

  function responder(area: AreaNivel) {
    setPontos((p) => ({ ...p, [area]: p[area] + 1 }));
    setPasso((i) => i + 1);
  }

  function reiniciar() {
    setPontos({ fundamentos: 0, frontend: 0, backend: 0, mobile: 0 });
    setPasso(0);
  }

  return (
    <section id="nivelamento" className="mt-16 scroll-mt-24">
      <div className="mx-auto max-w-2xl rounded-3xl border border-primary/30 bg-card/70 p-6 backdrop-blur md:p-8">
        <p className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
          <Compass className="h-4 w-4" /> Teste de 1 minuto
        </p>
        <h2 className="text-2xl font-black">Onde você começa?</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Quatro perguntas e a gente indica sua primeira trilha — sem precisar saber nada antes.
        </p>

        {!finalizado ? (
          <div className="mt-5">
            <p className="mb-3 text-xs font-bold text-muted-foreground">
              Pergunta {passo + 1} de {PERGUNTAS_NIVEL.length}
            </p>
            <p className="mb-4 text-lg font-bold">{PERGUNTAS_NIVEL[passo].pergunta}</p>
            <div className="space-y-2">
              {PERGUNTAS_NIVEL[passo].opcoes.map((op) => (
                <button
                  key={op.texto}
                  type="button"
                  onClick={() => responder(op.area)}
                  className="w-full rounded-xl border-2 border-border bg-secondary/50 px-4 py-3 text-left text-sm font-medium transition hover:border-primary/60 hover:bg-primary/10"
                >
                  {op.texto}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-5">
            <p className="flex items-start gap-2 rounded-xl bg-success/15 p-4 font-bold text-success">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <span>
                Seu ponto de partida: {RECOMENDACOES[recomendada].titulo}
                <span className="mt-1 block text-sm font-semibold text-muted-foreground">{RECOMENDACOES[recomendada].desc}</span>
              </span>
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/auth" search={{ mode: "signup" as const }}>
                <Button className="bg-gradient-primary glow-primary font-bold">
                  Começar por aqui <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
              <Button variant="outline" onClick={reiniciar}>
                <RotateCcw className="mr-1 h-4 w-4" /> Refazer teste
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Landing() {
  const { data: trilhasPublicas } = useQuery({
    queryKey: ["trilhas_publicas"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("trilhas")
        .select("id, slug, titulo, descricao, cor, icone")
        .eq("ativo", true)
        .order("ordem");
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link to="/" className="flex items-center gap-2 text-xl font-black tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-primary glow-primary">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </span>
          <span>Nerd<span className="text-gradient-primary">Quest</span></span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-3">
          <a href="#catalogo" className="hidden rounded-md px-2 py-1 text-sm font-semibold text-muted-foreground transition hover:text-foreground md:inline">
            Trilhas
          </a>
          <a href="#nivelamento" className="hidden rounded-md px-2 py-1 text-sm font-semibold text-muted-foreground transition hover:text-foreground md:inline">
            Teste de nível
          </a>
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

        {/* METODOLOGIA */}
        <section className="mt-16">
          <h2 className="text-center text-3xl font-black">
            Aqui você aprende <span className="text-gradient-primary">fazendo</span>
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-muted-foreground">
            Teoria curta e direto ao ponto, código de verdade em todas as aulas e um projeto que junta tudo no fim.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { icon: BookOpen, titulo: "Saber", desc: "O conceito explicado com exemplo comentado — sem enrolação, sem pré-requisito escondido." },
              { icon: Hammer, titulo: "Praticar", desc: "Você escreve, roda e quebra código no navegador: Python, JavaScript, SQL, HTML/CSS e simuladores reais." },
              { icon: Rocket, titulo: "Entregar", desc: "Um projeto integrador ponta a ponta: requisitos, design, front, back, testes/CI e versão mobile — com certificado." },
            ].map(({ icon: Icon, titulo, desc }) => (
              <div key={titulo} className="rounded-2xl border border-border bg-card/60 p-6 text-center backdrop-blur">
                <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-success/15 text-success">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-black">{titulo}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CARREIRAS */}
        <section className="mt-16">
          <h2 className="text-2xl font-black">Qual é o seu momento?</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { titulo: "Iniciando na área", desc: "Lógica, algoritmos e estruturas — a base de tudo, para qualquer linguagem.", slug: "fundamentos" },
              { titulo: "Quero construir sites", desc: "HTML/CSS/JS, responsividade, Git e o primeiro site publicado.", slug: "frontend" },
              { titulo: "Quero o bastidor (back-end)", desc: "Python, SQL, APIs REST, autenticação e arquitetura de servidor.", slug: "backend-dados" },
              { titulo: "Quero produto e mobile", desc: "UX/UI, Figma, Design System e PWA instalável.", slug: "mobile-ux" },
            ].map((c) => (
              <Link key={c.slug} to="/auth" search={{ mode: "signup" as const }} className="group block">
                <div className="h-full rounded-2xl border border-border bg-card/60 p-5 transition group-hover:-translate-y-0.5 group-hover:border-primary/50">
                  <p className="font-black group-hover:text-primary">{c.titulo}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
                  <p className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-success">
                    Começar agora <ArrowRight className="h-3 w-3" />
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <Nivelamento />

        {/* CATÁLOGO */}
        <section id="catalogo" className="mt-16 scroll-mt-24 pb-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-black">Catálogo de trilhas</h2>
              <p className="mt-1 text-sm text-muted-foreground">Da lógica ao deploy: escolha uma trilha e comece a ganhar XP hoje.</p>
            </div>
            <Link to="/auth" search={{ mode: "signup" as const }}>
              <Button className="bg-gradient-primary glow-primary font-bold">7 dias grátis</Button>
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {trilhasPublicas?.map((t: any) => (
              <Link key={t.id} to="/auth" search={{ mode: "signup" as const }} className="group block">
                <div className="h-full rounded-2xl border border-border bg-card/60 p-5 transition group-hover:-translate-y-0.5 group-hover:border-primary/50">
                  <div className="mb-3 flex items-start justify-between">
                    <TrilhaIconTile cor={t.cor} icone={t.icone} />
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
                      {GRUPO_LABEL[grupoDaTrilha(t.slug)]}
                    </span>
                  </div>
                  <p className="font-black group-hover:text-primary">{t.titulo}</p>
                  <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{t.descricao}</p>
                </div>
              </Link>
            ))}
            {!trilhasPublicas && (
              <p className="col-span-full py-6 text-center text-sm text-muted-foreground">Carregando catálogo…</p>
            )}
            {trilhasPublicas?.length === 0 && (
              <p className="col-span-full py-6 text-center text-sm text-muted-foreground">Catálogo em preparação — crie sua conta e seja avisado.</p>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-border/50 py-6 text-center text-xs text-muted-foreground">
        © NerdQuest · Feito para quem quer virar dev jogando.
      </footer>
    </div>
  );
}
