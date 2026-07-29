import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, CheckCircle2, Lock, Sparkles, Brain, Layers, Boxes, GitBranch, Ruler, Server, BookOpen } from "lucide-react";
import { Card } from "@/components/ui/card";

const ICONS: Record<string, any> = { Sparkles, Brain, Layers, Boxes, GitBranch, Ruler, Server, BookOpen };

export function trilhaIcon(nome?: string | null) {
  return (nome && ICONS[nome]) || BookOpen;
}

export function nivelDaLicao(ordem: number) {
  if (ordem <= 2) return "Iniciante";
  if (ordem <= 6) return "Intermediario";
  return "Avancado";
}

export function TrilhaIconTile({ cor, icone, size = "md" }: { cor: string; icone?: string | null; size?: "md" | "lg" }) {
  const Icon = trilhaIcon(icone);
  const dim = size === "lg" ? "h-12 w-12" : "h-11 w-11";
  return (
    <div
      className={`grid ${dim} shrink-0 place-items-center rounded-xl text-primary-foreground`}
      style={{ background: `linear-gradient(135deg, ${cor}, ${cor}99)` }}
    >
      <Icon className={size === "lg" ? "h-6 w-6" : "h-5 w-5"} />
    </div>
  );
}

export function TrilhaCard({ trilha }: { trilha: any }) {
  return (
    <Link to="/trilha/$slug" params={{ slug: trilha.slug }} className="block">
      <Card className="group relative h-full overflow-hidden p-5 transition hover:-translate-y-0.5 hover:border-primary/50">
        <div className="mb-4 flex items-start justify-between">
          <TrilhaIconTile cor={trilha.cor} icone={trilha.icone} />
          <ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
        </div>
        <p className="font-black">{trilha.titulo}</p>
        <p className="mt-1 text-sm text-muted-foreground">{trilha.descricao}</p>
      </Card>
    </Link>
  );
}

export function LicaoRow({
  trilhaSlug, trilhaTitulo, licao, index, state,
}: {
  trilhaSlug: string;
  trilhaTitulo: string;
  licao: any;
  index: number;
  state: "open" | "done" | "locked" | "premium";
}) {
  const disabled = state === "locked" || state === "premium";
  const body = (
    <Card
      className={`flex items-center gap-3 p-4 transition ${
        disabled ? "opacity-60" : "hover:border-primary/50 cursor-pointer"
      }`}
    >
      <div
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-black ${
          state === "done"
            ? "bg-success/20 text-success ring-1 ring-success/50"
            : disabled
              ? "bg-muted text-muted-foreground"
              : "bg-muted/60 text-muted-foreground ring-1 ring-border"
        }`}
      >
        {state === "done" ? <CheckCircle2 className="h-4 w-4" /> : disabled && state === "premium" ? <Lock className="h-3.5 w-3.5" /> : index + 1}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate font-bold">{licao.titulo}</p>
        <p className="truncate text-xs text-muted-foreground">
          {state === "premium" ? "Precisa de Premium" : `${nivelDaLicao(licao.ordem)} · ${trilhaTitulo}`}
        </p>
      </div>

      <span className="text-sm font-black text-success">+{licao.xp_recompensa} XP</span>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </Card>
  );
  if (disabled) return body;
  return (
    <Link to="/licao/$trilha/$licao" params={{ trilha: trilhaSlug, licao: licao.id }} className="block">
      {body}
    </Link>
  );
}
