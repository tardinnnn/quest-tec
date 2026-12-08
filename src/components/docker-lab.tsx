import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, CircleAlert, FileCode2, Send } from "lucide-react";
import { cn } from "@/lib/utils";

const INITIAL_YAML = `version: "3.8"
services:
  web:
    image: nginx:alpine
    # faltam: publicar a porta e reiniciar sozinho se cair
`;

type Check = { id: string; label: string; hint: string; test: (yaml: string) => boolean };

const CHECKS: Check[] = [
  {
    id: "services",
    label: "Declara um serviço (services:)",
    hint: "O topo do compose lista os serviços em `services:`.",
    test: (y) => /services:/.test(y) && /web:/.test(y),
  },
  {
    id: "image",
    label: "Define a imagem (image:)",
    hint: "Todo serviço precisa de uma imagem, ex.: `image: nginx:alpine`.",
    test: (y) => /image:\s*\S+/.test(y),
  },
  {
    id: "ports",
    label: "Publica uma porta (ports: \"8080:80\")",
    hint: "Adicione:\n    ports:\n      - \"8080:80\"\n(porta do hospedeiro : porta do container)",
    test: (y) => /ports:/.test(y) && /"?\d+:\d+"?/.test(y),
  },
  {
    id: "restart",
    label: "Reinicia sozinho se cair (restart:)",
    hint: "Adicione `restart: unless-stopped` ao serviço.",
    test: (y) => /restart:\s*(always|unless-stopped|on-failure)/.test(y),
  },
];

/** Lab guiado de Docker Compose: o aluno completa o YAML e o validador checa cada exigência. */
export function DockerLab({ onCompleted }: { onCompleted?: () => void }) {
  const [yaml, setYaml] = useState(INITIAL_YAML);
  const [checked, setChecked] = useState(false);
  const completedRef = useRef(false);

  const results = CHECKS.map((c) => ({ ...c, pass: c.test(yaml) }));
  const allPass = results.every((r) => r.pass);

  function validar() {
    setChecked(true);
    if (allPass && !completedRef.current) {
      completedRef.current = true;
      onCompleted?.();
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/40 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <FileCode2 className="h-4 w-4 text-success" />
          <span className="font-mono text-xs text-muted-foreground">docker-compose.yml — complete e valide</span>
        </div>
        <Button size="sm" className="h-8 bg-success font-bold text-success-foreground hover:bg-success/90" onClick={validar}>
          <Send className="mr-1 h-3.5 w-3.5" /> Validar compose
        </Button>
      </div>

      <div className="grid gap-4 p-4 md:grid-cols-[1fr_250px]">
        <textarea
          value={yaml}
          onChange={(e) => setYaml(e.target.value)}
          spellCheck={false}
          aria-label="Editor de docker-compose.yml"
          className="min-h-[220px] w-full resize-y rounded-xl border border-border bg-background p-4 font-mono text-sm leading-6 outline-none"
        />

        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Exigências do lab</p>
          {results.map((r) => {
            const show = checked;
            const ok = !show || r.pass;
            return (
              <div key={r.id} className={cn("flex items-start gap-2 text-sm", ok ? (show ? "text-success" : "text-muted-foreground") : "text-destructive")}>
                {show && r.pass ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : show && !r.pass ? <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> : <span className="mt-1.5 h-3 w-3 shrink-0 rounded-full border border-current" />}
                <span>
                  {r.label}
                  {show && !r.pass && <span className="mt-1 block whitespace-pre-line text-xs text-muted-foreground">{r.hint}</span>}
                </span>
              </div>
            );
          })}
          {checked && allPass && (
            <p className="rounded-xl bg-success/15 p-3 text-sm font-bold text-success">
              Compose válido! Com `docker compose up` esse Nginx sobe com a porta publicada e reinicia sozinho. 🐳
            </p>
          )}
          {!checked && (
            <p className="text-xs leading-5 text-muted-foreground">
              Complete o arquivo até passar nas 4 exigências e clique em Validar.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
