import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, Download, MousePointerClick } from "lucide-react";
import { cn } from "@/lib/utils";

type TaskId = "titulo" | "card" | "botao";
const TASKS: Array<{ id: TaskId; label: string }> = [
  { id: "titulo", label: "Identificar o título principal (H1)" },
  { id: "card", label: "Identificar o card de conteúdo" },
  { id: "botao", label: "Identificar o botão primário (CTA)" },
];

const SPEC = {
  cores: { brand: "#8b5cf6", fundo: "#0b0614", texto: "#ffffff" },
  tipografia: { h1: "20px / 800", corpo: "14px / 400" },
  espacamento: { base: 16, card: 20 },
  raio: 12,
  componentes: ["ScreenHeader", "ProgressCard", "ButtonPrimary"],
};

/** Lab estilo Figma: clicar nos elementos do protótipo para identificar título, card e CTA, e extrair a especificação. */
export function FigmaLab({ onCompleted }: { onCompleted?: () => void }) {
  const [found, setFound] = useState<Set<TaskId>>(new Set());
  const [hint, setHint] = useState<string | null>(null);
  const [spec, setSpec] = useState(false);
  const completedRef = useRef(false);

  function mark(id: TaskId) {
    setFound((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    setHint(null);
  }

  function markDistrator() {
    setHint("Isso é o rodapé — não está na lista de extração desta tela.");
  }

  const allFound = TASKS.every((t) => found.has(t.id));

  function extract() {
    setSpec(true);
    if (!completedRef.current) {
      completedRef.current = true;
      onCompleted?.();
    }
  }

  const zoneCls = (id: TaskId) =>
    cn(
      "cursor-pointer rounded-xl transition outline-none focus-visible:ring-2 focus-visible:ring-primary",
      found.has(id) ? "ring-2 ring-success" : "hover:ring-2 hover:ring-primary/60",
    );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/40 px-4 py-2.5">
        <span className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <MousePointerClick className="h-4 w-4 text-success" /> protótipo · tela "Trilha Python"
        </span>
        <Button size="sm" className="h-8 bg-success font-bold text-success-foreground hover:bg-success/90" onClick={extract} disabled={!allFound || spec}>
          <Download className="mr-1 h-3.5 w-3.5" /> Extrair especificação
        </Button>
      </div>

      <div className="grid gap-4 p-4 md:grid-cols-[280px_1fr]">
        <div className="mx-auto w-full max-w-[280px] space-y-3 rounded-[2rem] border border-border bg-background p-4 shadow-xl">
          <button type="button" onClick={() => mark("titulo")} className={cn("w-full text-left", zoneCls("titulo"))} aria-label="Título principal do protótipo">
            <span className="block text-lg font-black">Trilha Python</span>
            <span className="block text-xs text-muted-foreground">8 lições · 120 XP</span>
          </button>

          <button type="button" onClick={() => mark("card")} className={cn("block w-full border border-border bg-secondary/40 p-4 text-left", zoneCls("card"))} aria-label="Card de conteúdo do protótipo">
            <span className="block text-sm font-bold">Progresso</span>
            <span className="mt-2 block h-2 rounded-full bg-muted">
              <span className="block h-2 w-1/3 rounded-full bg-primary" />
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">3 de 8 lições</span>
          </button>

          <button type="button" onClick={() => mark("botao")} className={cn("w-full bg-gradient-primary py-3 text-sm font-black text-white", zoneCls("botao"))} aria-label="Botão primário do protótipo">
            Continuar
          </button>

          <button type="button" onClick={markDistrator} className="block w-full pt-1 text-center text-[11px] text-muted-foreground" aria-label="Rodapé do protótipo">
            NerdQuest © 2026
          </button>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Missões de leitura do protótipo</p>
          {TASKS.map((t) => {
            const done = found.has(t.id);
            return (
              <p key={t.id} className={cn("flex items-start gap-2 text-sm", done ? "text-success" : "text-muted-foreground")}>
                {done ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0" />}
                {t.label}
              </p>
            );
          })}
          {hint && <p className="rounded-xl bg-warning/15 p-3 text-sm text-warning">{hint}</p>}

          <div className="rounded-xl border border-border p-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Tokens detectados no frame</p>
            <div className="flex flex-wrap gap-2 font-mono text-[11px]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2 py-1"><span className="h-3 w-3 rounded-full bg-[#8b5cf6]" /> brand #8b5cf6</span>
              <span className="rounded-full bg-secondary px-2 py-1">spacing 16</span>
              <span className="rounded-full bg-secondary px-2 py-1">radius 12</span>
              <span className="rounded-full bg-secondary px-2 py-1">text 20/800</span>
            </div>
          </div>

          {spec && (
            <div>
              <p className="mb-1 text-sm font-bold text-success">Especificação extraída — pronta para virar código:</p>
              <pre className="overflow-auto rounded-xl bg-background p-3 font-mono text-[11px] leading-5">{JSON.stringify(SPEC, null, 2)}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
