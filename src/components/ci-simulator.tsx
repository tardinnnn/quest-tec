import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, Loader2, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

const STAGES = [
  { name: "Checkout", cmd: "git push → CI dispara o pipeline", logs: ["Repositório clonado na runner"] },
  { name: "Instalar dependências", cmd: "npm ci", logs: ["412 pacotes instalados em 8s"] },
  { name: "Testes (Jest)", cmd: "npm test", logs: ["✓ 12 testes passaram, 0 falharam"] },
  { name: "Build", cmd: "npm run build", logs: ["✓ build concluído (bundle gerado)"] },
  { name: "Imagem Docker", cmd: "docker build -t nerdquest:latest . && docker push", logs: ["✓ imagem publicada no registro"] },
  { name: "Deploy + health check", cmd: "deploy → GET /health", logs: ["✓ app no ar, health check retornou 200"] },
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Simulador de pipeline CI/CD: roda as etapas em sequência e mostra o log, como um GitHub Actions simplificado. */
export function CiSimulator({ onCompleted }: { onCompleted?: () => void }) {
  const [current, setCurrent] = useState(-1);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const completedRef = useRef(false);

  async function run() {
    if (running) return;
    setRunning(true);
    setDone(false);
    setLogs([]);
    for (let i = 0; i < STAGES.length; i++) {
      setCurrent(i);
      setLogs((l) => [...l, `$ ${STAGES[i].cmd}`]);
      await sleep(650);
      setLogs((l) => [...l, ...STAGES[i].logs]);
      await sleep(350);
    }
    setCurrent(STAGES.length);
    setRunning(false);
    setDone(true);
    if (!completedRef.current) {
      completedRef.current = true;
      onCompleted?.();
    }
  }

  function reset() {
    completedRef.current = false;
    setCurrent(-1);
    setRunning(false);
    setDone(false);
    setLogs([]);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/40 px-4 py-2.5">
        <span className="font-mono text-xs text-muted-foreground">pipeline · main → produção</span>
        <div className="flex items-center gap-2">
          {done && (
            <Button size="sm" variant="ghost" className="h-8" onClick={reset}>
              <RotateCcw className="mr-1 h-3.5 w-3.5" /> Reiniciar
            </Button>
          )}
          <Button size="sm" className="h-8 bg-success font-bold text-success-foreground hover:bg-success/90" onClick={run} disabled={running}>
            {running ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Play className="mr-1 h-3.5 w-3.5" />}
            {done ? "Executar de novo" : "Executar pipeline"}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 p-4 md:grid-cols-[240px_1fr]">
        <ol className="space-y-2">
          {STAGES.map((s, i) => {
            const isDone = done || current > i;
            const isCurrent = running && current === i;
            return (
              <li key={s.name} className={cn("flex items-start gap-2 text-sm", isDone ? "text-success" : isCurrent ? "text-foreground" : "text-muted-foreground")}>
                {isDone ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : isCurrent ? (
                  <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>
                  <b>{s.name}</b>
                  <span className="block font-mono text-[11px] opacity-70">{s.cmd}</span>
                </span>
              </li>
            );
          })}
        </ol>

        <div className="rounded-xl bg-background p-3 font-mono text-[11px] leading-5 text-muted-foreground">
          {logs.length === 0 ? (
            <p>(nenhum log ainda — execute o pipeline)</p>
          ) : (
            logs.map((line, i) => (
              <p key={i} className={line.startsWith("$") ? "font-bold text-foreground" : line.startsWith("✓") ? "text-success" : undefined}>
                {line}
              </p>
            ))
          )}
          {done && <p className="mt-1 font-bold text-success">Pipeline verde: commit virou deploy sem você tocar no servidor. 💚</p>}
        </div>
      </div>
    </div>
  );
}
