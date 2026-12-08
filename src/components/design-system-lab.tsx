import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, CircleAlert, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "danger";

const SCENARIOS: Array<{ prompt: string; expected: Variant; hint: string }> = [
  {
    prompt: "Salvar alterações (ação principal do formulário)",
    expected: "primary",
    hint: "A ação principal merece o botão de destaque da marca.",
  },
  {
    prompt: "Cancelar e voltar (ação secundária)",
    expected: "secondary",
    hint: "Ação secundária usa o botão neutro, sem competir com o primário.",
  },
  {
    prompt: "Excluir a conta (ação destrutiva e irreversível)",
    expected: "danger",
    hint: "Destrutivo pede a variante de perigo — vermelho comunica risco.",
  },
];

const VARIANTS: Array<{ id: Variant; label: string; cls: string }> = [
  { id: "primary", label: "Primário", cls: "bg-gradient-primary text-white font-black" },
  { id: "secondary", label: "Secundário", cls: "border border-border bg-secondary/50 font-bold" },
  { id: "danger", label: "Destrutivo", cls: "bg-destructive text-white font-bold" },
];

/** Playground de Design System: escolher a variante correta de botão para cada situação. */
export function DesignSystemLab({ onCompleted }: { onCompleted?: () => void }) {
  const [step, setStep] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const completedRef = useRef(false);

  const done = step >= SCENARIOS.length;
  const current = SCENARIOS[step];

  function choose(variant: Variant) {
    if (done || busy || !current) return;
    if (variant === current.expected) {
      setWrong(null);
      const next = step + 1;
      setStep(next);
      if (next >= SCENARIOS.length && !completedRef.current) {
        completedRef.current = true;
        onCompleted?.();
      }
    } else {
      setBusy(true);
      setWrong(current.hint);
      setTimeout(() => {
        setWrong(null);
        setBusy(false);
      }, 1600);
    }
  }

  function reset() {
    completedRef.current = false;
    setStep(0);
    setWrong(null);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/40 px-4 py-2.5">
        <span className="font-mono text-xs text-muted-foreground">playground · biblioteca de componentes</span>
        <Button size="sm" variant="ghost" className="h-8" onClick={reset}>
          <RotateCcw className="mr-1 h-3.5 w-3.5" /> Reiniciar
        </Button>
      </div>

      <div className="grid gap-4 p-4 md:grid-cols-[1fr_250px]">
        <div className="space-y-3">
          {done ? (
            <p className="rounded-xl bg-success/15 p-4 text-sm font-bold text-success">
              Sistema consistente! Um DS bom é isso: a mesma decisão de interface, sempre — sem reinventar botão a cada tela.
            </p>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                Cenário {step + 1} de {SCENARIOS.length} — qual variante usar?
              </p>
              <p className="rounded-xl border border-border bg-secondary/30 p-4 text-base font-bold">{current.prompt}</p>
              <div className="flex flex-wrap gap-2">
                {VARIANTS.map((v) => (
                  <Button key={v.id} size="lg" className={cn("pointer-events-auto", v.cls)} onClick={() => choose(v.id)} disabled={busy}>
                    {v.label}
                  </Button>
                ))}
              </div>
              {wrong && (
                <p className="flex items-start gap-2 rounded-xl bg-destructive/15 p-3 text-sm font-semibold text-destructive">
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> {wrong}
                </p>
              )}
            </>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Cenários</p>
          {SCENARIOS.map((s, i) => {
            const isDone = i < step;
            const isCurrent = i === step && !done;
            return (
              <p key={s.prompt} className={cn("flex items-start gap-2 text-sm", isDone ? "text-success" : isCurrent ? "text-foreground" : "text-muted-foreground")}>
                {isDone ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0" />}
                {s.prompt}
              </p>
            );
          })}
          <p className="pt-1 text-xs leading-5 text-muted-foreground">
            Importante: a missão não é clicar certo — é internalizar que sistema de design é decisão documentada e reutilizável.
          </p>
        </div>
      </div>
    </div>
  );
}
