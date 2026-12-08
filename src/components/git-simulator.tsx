import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, GitBranch, GitCommitHorizontal, GitMerge, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

type Commit = { id: number; label: string; branch: "main" | "feature" };

const LABELS = ["mudança 1", "mudança 2", "mudança 3", "mudança 4", "mudança 5"];

/**
 * Simulador didático de branches: editar → add → commit na feature → merge na main.
 * Nenhum comando roda de verdade; o objetivo é fixar o fluxo antes do Git real.
 */
export function GitSimulator({ onCompleted }: { onCompleted?: () => void }) {
  const [commits, setCommits] = useState<Commit[]>([{ id: 1, label: "c1 · inicial", branch: "main" }]);
  const [nextId, setNextId] = useState(2);
  const [hasFeature, setHasFeature] = useState(false);
  const [current, setCurrent] = useState<"main" | "feature">("main");
  const [dirty, setDirty] = useState(false);
  const [staged, setStaged] = useState(false);
  const [merged, setMerged] = useState(false);
  const [log, setLog] = useState<string[]>(["$ git init (repositório criado com o commit c1 na main)"]);
  const completedRef = useRef(false);

  const featureCommits = commits.filter((c) => c.branch === "feature").length;
  const steps = [
    { label: "Criar a branch feature (git checkout -b feature)", done: hasFeature },
    { label: "Commitar pelo menos uma mudança na feature", done: featureCommits > 0 },
    { label: "Voltar para a main e fazer merge (git merge feature)", done: merged },
  ];

  function pushLog(line: string) {
    setLog((l) => [...l.slice(-7), line]);
  }

  function editFile() {
    if (dirty || merged) return;
    setDirty(true);
    pushLog("$ editar arquivo index.html  (mudança ainda não está no histórico)");
  }

  function stage() {
    if (!dirty || staged) return;
    setStaged(true);
    pushLog("$ git add .   (mudança entrou para a área de stage)");
  }

  function commit() {
    if (!staged) return;
    const label = LABELS[Math.min(featureCommits, LABELS.length - 1)];
    setCommits((cs) => [...cs, { id: nextId, label: `c${nextId} · ${label}`, branch: current }]);
    setNextId((n) => n + 1);
    setDirty(false);
    setStaged(false);
    pushLog(`$ git commit -m "${label}"   (na ${current})`);
  }

  function createBranch() {
    if (hasFeature) return;
    setHasFeature(true);
    setCurrent("feature");
    pushLog("$ git checkout -b feature   (branch criada a partir da main)");
  }

  function switchTo(branch: "main" | "feature") {
    if (branch === current || (branch === "feature" && !hasFeature)) return;
    setCurrent(branch);
    pushLog(`$ git checkout ${branch}`);
  }

  function merge() {
    if (current !== "main" || !hasFeature || featureCommits === 0 || merged) return;
    setCommits((cs) => [...cs, { id: nextId, label: `c${nextId} · merge feature → main`, branch: "main" }]);
    setNextId((n) => n + 1);
    setMerged(true);
    pushLog("$ git merge feature   (histórico da feature entrou na main)");
    if (!completedRef.current) {
      completedRef.current = true;
      onCompleted?.();
    }
  }

  function reset() {
    completedRef.current = false;
    setCommits([{ id: 1, label: "c1 · inicial", branch: "main" }]);
    setNextId(2);
    setHasFeature(false);
    setCurrent("main");
    setDirty(false);
    setStaged(false);
    setMerged(false);
    setLog(["$ git init (repositório criado com o commit c1 na main)"]);
  }

  const lanes: Array<{ name: "main" | "feature"; commits: Commit[] }> = [
    { name: "main", commits: commits.filter((c) => c.branch === "main") },
    ...(hasFeature ? [{ name: "feature" as const, commits: commits.filter((c) => c.branch === "feature") }] : []),
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/40 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4 w-4 text-success" />
          <span className="font-mono text-xs text-muted-foreground">
            simulador git · branch atual: <b className="text-foreground">{current}</b>
          </span>
        </div>
        <Button size="sm" variant="ghost" className="h-8" onClick={reset}>
          <RotateCcw className="mr-1 h-3.5 w-3.5" /> Reiniciar
        </Button>
      </div>

      <div className="grid gap-4 p-4 md:grid-cols-[1fr_240px]">
        <div className="space-y-3">
          {lanes.map((lane) => (
            <div key={lane.name} className="flex items-center gap-2">
              <span
                className={cn(
                  "w-16 shrink-0 rounded-md px-2 py-1 text-center font-mono text-[11px] font-bold",
                  lane.name === "main" ? "bg-primary/20 text-primary" : "bg-success/20 text-success",
                  current === lane.name && "ring-1 ring-current",
                )}
              >
                {lane.name}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {lane.commits.map((c, i) => (
                  <span key={c.id} className="flex items-center gap-1.5">
                    {i > 0 && <span className="text-muted-foreground">→</span>}
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 font-mono text-[11px]">
                      <GitCommitHorizontal className="h-3 w-3 text-muted-foreground" />
                      {c.label}
                    </span>
                  </span>
                ))}
                {lane.commits.length === 0 && (
                  <span className="text-xs italic text-muted-foreground">(mesmo ponto da main — nenhum commit ainda)</span>
                )}
              </div>
            </div>
          ))}

          <div className="flex flex-wrap gap-2 pt-1">
            <Button size="sm" variant="secondary" onClick={editFile} disabled={dirty || merged}>
              Editar arquivo
            </Button>
            <Button size="sm" variant="secondary" onClick={stage} disabled={!dirty || staged}>
              git add .
            </Button>
            <Button size="sm" variant="secondary" onClick={commit} disabled={!staged}>
              git commit
            </Button>
            <Button size="sm" variant="secondary" onClick={createBranch} disabled={hasFeature}>
              <GitBranch className="mr-1 h-3.5 w-3.5" /> checkout -b feature
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => switchTo(current === "main" ? "feature" : "main")}
              disabled={!hasFeature || merged}
            >
              checkout {current === "main" ? "feature" : "main"}
            </Button>
            <Button
              size="sm"
              className="bg-success font-bold text-success-foreground hover:bg-success/90"
              onClick={merge}
              disabled={current !== "main" || !hasFeature || featureCommits === 0 || merged}
            >
              <GitMerge className="mr-1 h-3.5 w-3.5" /> merge feature
            </Button>
          </div>

          <div className="rounded-xl bg-background p-3 font-mono text-[11px] leading-5 text-muted-foreground">
            {log.map((line, i) => (
              <p key={i} className={i === log.length - 1 ? "text-foreground" : undefined}>
                {line}
              </p>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Fluxo esperado</p>
          {steps.map((s) => (
            <p key={s.label} className={cn("flex items-start gap-2 text-sm", s.done ? "text-success" : "text-muted-foreground")}>
              {s.done ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0" />}
              {s.label}
            </p>
          ))}
          {merged && (
            <p className="rounded-xl bg-success/15 p-3 text-sm font-bold text-success">
              Fluxo completo! É assim que se trabalha com branches: isola a mudança, commita e junta de volta na main.
            </p>
          )}
          <p className="text-xs leading-5 text-muted-foreground">
            {staged
              ? "A mudança está na área de stage — só entra no histórico com o commit."
              : dirty
                ? "Arquivo editado, mas fora do histórico até o git add + commit."
                : "Edite, faça add, commite. Repare: commitar sem add não funciona — igual ao Git de verdade."}
          </p>
        </div>
      </div>
    </div>
  );
}
