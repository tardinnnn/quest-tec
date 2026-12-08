import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, Globe, Send } from "lucide-react";
import { cn } from "@/lib/utils";

type Produto = { id: number; nome: string; preco: number };
type LogItem = { method: string; path: string; status: number };

const METODOS = ["GET", "POST", "DELETE"] as const;
type Metodo = (typeof METODOS)[number];

/**
 * Simulador didático de API REST: monta requisições contra uma "API" em memória
 * e mostra a resposta (status + JSON), como um Postman simplificado.
 */
export function ApiSimulator({ onCompleted }: { onCompleted?: () => void }) {
  const [produtos, setProdutos] = useState<Produto[]>([
    { id: 1, nome: "Teclado", preco: 199 },
    { id: 2, nome: "Mouse", preco: 99 },
  ]);
  const [metodo, setMetodo] = useState<Metodo>("GET");
  const [recurso, setRecurso] = useState<"lista" | "item1" | "item2">("lista");
  const [nomeNovo, setNomeNovo] = useState("Monitor");
  const [precoNovo, setPrecoNovo] = useState("899");
  const [status, setStatus] = useState<number | null>(null);
  const [resposta, setResposta] = useState<string>("Faça a primeira requisição: GET em /produtos.");
  const [fezGet, setFezGet] = useState(false);
  const [fezPost, setFezPost] = useState(false);
  const [fezGetItem, setFezGetItem] = useState(false);
  const [log, setLog] = useState<LogItem[]>([]);
  const completedRef = useRef(false);

  const itemId = recurso === "item1" ? 1 : recurso === "item2" ? 2 : null;
  const path = itemId ? `/produtos/${itemId}` : "/produtos";

  const steps = [
    { label: "GET /produtos — listar o recurso", done: fezGet },
    { label: "POST /produtos — criar um item (201)", done: fezPost },
    { label: "GET /produtos/:id — buscar um item só", done: fezGetItem },
  ];

  function responder(metodoAtual: Metodo, statusCode: number, corpo: unknown) {
    setStatus(statusCode);
    setResposta(corpo === null ? "(resposta sem corpo)" : JSON.stringify(corpo, null, 2));
    setLog((l) => [...l.slice(-5), { method: metodoAtual, path, status: statusCode }]);
  }

  function enviar() {
    if (metodo === "GET") {
      if (itemId === null) {
        responder("GET", 200, produtos);
        setFezGet(true);
      } else {
        const item = produtos.find((p) => p.id === itemId);
        if (item) {
          responder("GET", 200, item);
          setFezGetItem(true);
        } else {
          responder("GET", 404, { erro: `Produto ${itemId} não encontrado` });
        }
      }
      return;
    }
    if (metodo === "POST") {
      if (itemId !== null) {
        responder("POST", 404, { erro: "POST deve ir para /produtos (a coleção), não para um item" });
        return;
      }
      const preco = Number(String(precoNovo).replace(",", "."));
      if (!nomeNovo.trim() || Number.isNaN(preco)) {
        responder("POST", 400, { erro: "Informe nome e preço válidos" });
        return;
      }
      const novo: Produto = {
        id: produtos.reduce((max, p) => Math.max(max, p.id), 0) + 1,
        nome: nomeNovo.trim(),
        preco,
      };
      setProdutos((ps) => [...ps, novo]);
      responder("POST", 201, novo);
      setFezPost(true);
      return;
    }
    // DELETE
    if (itemId === null) {
      responder("DELETE", 404, { erro: "DELETE precisa de um id: /produtos/:id" });
      return;
    }
    const existe = produtos.some((p) => p.id === itemId);
    if (!existe) {
      responder("DELETE", 404, { erro: `Produto ${itemId} não encontrado` });
      return;
    }
    setProdutos((ps) => ps.filter((p) => p.id !== itemId));
    responder("DELETE", 204, null);
  }

  // completa quando os três passos forem feitos
  const todosFeitos = fezGet && fezPost && fezGetItem;
  if (todosFeitos && !completedRef.current) {
    completedRef.current = true;
    onCompleted?.();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/40 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-success" />
          <span className="font-mono text-xs text-muted-foreground">simulador de API REST · base: /produtos</span>
        </div>
        {status !== null && (
          <span
            className={cn(
              "rounded-full px-2.5 py-1 font-mono text-xs font-black",
              status < 300 ? "bg-success/20 text-success" : "bg-destructive/20 text-destructive",
            )}
          >
            {status}
          </span>
        )}
      </div>

      <div className="grid gap-4 p-4 md:grid-cols-[1fr_230px]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex overflow-hidden rounded-lg border border-border">
              {METODOS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMetodo(m)}
                  className={cn(
                    "px-3 py-2 font-mono text-xs font-black transition",
                    metodo === m
                      ? m === "GET"
                        ? "bg-primary text-primary-foreground"
                        : m === "POST"
                          ? "bg-success text-success-foreground"
                          : "bg-destructive text-white"
                      : "bg-secondary/40 text-muted-foreground hover:text-foreground",
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
            <select
              value={recurso}
              onChange={(e) => setRecurso(e.target.value as typeof recurso)}
              className="rounded-lg border border-border bg-secondary/40 px-2 py-2 font-mono text-xs outline-none"
              aria-label="Caminho do recurso"
            >
              <option value="lista">/produtos</option>
              <option value="item1">/produtos/1</option>
              <option value="item2">/produtos/2</option>
            </select>
            <Button
              size="sm"
              className="bg-gradient-primary font-bold"
              onClick={enviar}
            >
              <Send className="mr-1 h-3.5 w-3.5" /> Enviar
            </Button>
          </div>

          {metodo === "POST" && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-secondary/20 p-3">
              <span className="font-mono text-xs text-muted-foreground">corpo JSON:</span>
              <input
                value={nomeNovo}
                onChange={(e) => setNomeNovo(e.target.value)}
                placeholder="nome"
                className="w-36 rounded-lg border border-border bg-background px-2 py-1.5 font-mono text-xs outline-none"
                aria-label="Nome do produto"
              />
              <input
                value={precoNovo}
                onChange={(e) => setPrecoNovo(e.target.value)}
                placeholder="preço"
                className="w-24 rounded-lg border border-border bg-background px-2 py-1.5 font-mono text-xs outline-none"
                aria-label="Preço do produto"
              />
            </div>
          )}

          <div className="rounded-xl bg-background p-3">
            <p className="mb-1 font-mono text-[11px] font-bold text-muted-foreground">
              RESPOSTA {status !== null ? `· ${status}` : ""}
            </p>
            <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words font-mono text-xs leading-5">{resposta}</pre>
          </div>

          {log.length > 0 && (
            <div className="font-mono text-[11px] leading-5 text-muted-foreground">
              {log.map((l, i) => (
                <p key={i}>
                  <span className="font-bold text-foreground">{l.method}</span> {l.path} →{" "}
                  <span className={l.status < 300 ? "text-success" : "text-destructive"}>{l.status}</span>
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Fluxo esperado</p>
          {steps.map((s) => (
            <p key={s.label} className={cn("flex items-start gap-2 text-sm", s.done ? "text-success" : "text-muted-foreground")}>
              {s.done ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0" />}
              {s.label}
            </p>
          ))}
          {todosFeitos && (
            <p className="rounded-xl bg-success/15 p-3 text-sm font-bold text-success">
              Ciclo completo! Você listou, criou e buscou um recurso — o coração de qualquer API REST.
            </p>
          )}
          <p className="text-xs leading-5 text-muted-foreground">
            Repare nos status: <strong className="text-foreground">200</strong> ao ler, <strong className="text-foreground">201</strong> ao criar,{" "}
            <strong className="text-foreground">404</strong> quando o id não existe. APIs reais funcionam assim — com verbos e códigos padronizados.
          </p>
        </div>
      </div>
    </div>
  );
}
