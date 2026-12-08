import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, CircleAlert, Loader2, Play, RotateCcw, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type CodeLanguage = "python" | "javascript";

type RunStatus = "idle" | "running" | "done" | "passed" | "failed" | "error";

const JS_TIMEOUT_MS = 8_000;
const PY_TIMEOUT_MS = 60_000;
const PYODIDE_VERSION = "v0.26.4";
const PYODIDE_BASE = `https://cdn.jsdelivr.net/pyodide/${PYODIDE_VERSION}/full/`;

function escapeForScript(code: string): string {
  return code.replace(/<\/script/gi, "<\\/script");
}

function buildJsDoc(runId: number, code: string): string {
  return `<!doctype html><html><head><meta charset="utf-8"></head><body><script>
var out = [];
function fmt(v){ if (typeof v === 'string') return v; try { var s = JSON.stringify(v); return s === undefined ? String(v) : s; } catch(e){ return String(v); } }
['log','info','warn','error'].forEach(function(m){ var orig = console[m]; console[m] = function(){ var args = Array.prototype.slice.call(arguments); out.push(args.map(fmt).join(' ')); if (orig) orig.apply(console, args); }; });
window.addEventListener('error', function(e){ parent.postMessage({ runId: ${runId}, type: 'result', output: out.join('\\n'), error: String(e.message || e.error || 'Erro') }, '*'); });
try {
${escapeForScript(code)}
parent.postMessage({ runId: ${runId}, type: 'result', output: out.join('\\n') }, '*');
} catch (err) {
parent.postMessage({ runId: ${runId}, type: 'result', output: out.join('\\n'), error: String((err && err.stack) || err) }, '*');
}
<\/script></body></html>`;
}

function buildPythonDoc(runId: number, code: string): string {
  return `<!doctype html><html><head><meta charset="utf-8"></head><body>
<script src="${PYODIDE_BASE}pyodide.js"></script>
<script>
var USER_CODE = ${JSON.stringify(code)};
var buf = '';
function dec(arr){ return new TextDecoder().decode(arr); }
(async function(){
  try {
    var py = await loadPyodide({ indexURL: '${PYODIDE_BASE}' });
    py.setStdout({ write: function(s){ buf += dec(s); return s.length; } });
    py.setStderr({ write: function(s){ buf += dec(s); return s.length; } });
    await py.runPythonAsync(USER_CODE);
    parent.postMessage({ runId: ${runId}, type: 'result', output: buf.replace(/\\n$/, '') }, '*');
  } catch (err) {
    parent.postMessage({ runId: ${runId}, type: 'result', output: buf.replace(/\\n$/, ''), error: String((err && err.message) || err) }, '*');
  }
})();
<\/script></body></html>`;
}

export function CodeExecutor({
  language,
  fileName,
  initialCode,
  expectedOutput,
  mission,
  onVerified,
}: {
  language: CodeLanguage;
  fileName: string;
  initialCode: string;
  expectedOutput?: string;
  mission?: string;
  onVerified?: () => void;
}) {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState<string | null>(null);
  const [status, setStatus] = useState<RunStatus>("idle");
  const [frameKey, setFrameKey] = useState(0);
  const [doc, setDoc] = useState<string | null>(null);

  const pendingRef = useRef<{ runId: number; verify: boolean } | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const isPython = language === "python";
  const timeoutMs = isPython ? PY_TIMEOUT_MS : JS_TIMEOUT_MS;

  function clearTimer() {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }

  useEffect(() => clearTimer, []);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const pending = pendingRef.current;
      if (!pending) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data as { runId?: number; type?: string; output?: string; error?: string } | null;
      if (!data || data.type !== "result" || data.runId !== pending.runId) return;

      clearTimer();
      pendingRef.current = null;
      setDoc(null); // desmonta o iframe: encerra loops infinitos e libera CPU

      if (data.error) {
        setStatus("error");
        setOutput([data.output, `Erro: ${data.error}`].filter(Boolean).join("\n"));
        return;
      }
      const got = (data.output ?? "").trim();
      setOutput(data.output ?? "");
      if (pending.verify && expectedOutput !== undefined) {
        if (got === expectedOutput.trim()) {
          setStatus("passed");
          onVerified?.();
        } else {
          setStatus("failed");
        }
      } else {
        setStatus("done");
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [expectedOutput, onVerified]);

  function run(verify: boolean) {
    if (!code.trim()) {
      setStatus("error");
      setOutput("Escreva algum código antes de executar.");
      return;
    }
    const runId = Date.now();
    pendingRef.current = { runId, verify };
    setStatus("running");
    setOutput(null);
    setDoc(isPython ? buildPythonDoc(runId, code) : buildJsDoc(runId, code));
    setFrameKey((k) => k + 1);

    clearTimer();
    timeoutRef.current = setTimeout(() => {
      if (!pendingRef.current) return;
      pendingRef.current = null;
      setDoc(null);
      setStatus("error");
      setOutput(
        isPython
          ? "Tempo esgotado. Loop infinito ou o Python demorou demais para carregar."
          : "Tempo esgotado (8s). Provável loop infinito — a execução foi interrompida.",
      );
    }, timeoutMs);
  }

  function restore() {
    setCode(initialCode);
    setOutput(null);
    setStatus("idle");
    setDoc(null);
    pendingRef.current = null;
    clearTimer();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const target = e.currentTarget;
    const { selectionStart, selectionEnd } = target;
    const next = `${code.slice(0, selectionStart)}  ${code.slice(selectionEnd)}`;
    setCode(next);
    requestAnimationFrame(() => {
      target.selectionStart = target.selectionEnd = selectionStart + 2;
    });
  }

  const running = status === "running";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/40 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-destructive" />
          <span className="h-3 w-3 rounded-full bg-warning" />
          <span className="h-3 w-3 rounded-full bg-success" />
          <span className="ml-2 font-mono text-xs text-muted-foreground">
            {fileName} · {isPython ? "Python" : "JavaScript"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" className="h-8" onClick={restore} disabled={running}>
            <RotateCcw className="mr-1 h-3.5 w-3.5" /> Restaurar
          </Button>
          <Button
            size="sm"
            className="h-8 bg-success font-bold text-success-foreground hover:bg-success/90"
            onClick={() => run(false)}
            disabled={running}
          >
            {running ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Play className="mr-1 h-3.5 w-3.5" />}
            Executar
          </Button>
          {expectedOutput !== undefined && (
            <Button size="sm" className="h-8 bg-gradient-primary font-bold" onClick={() => run(true)} disabled={running}>
              <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Verificar
            </Button>
          )}
        </div>
      </div>

      {mission && (
        <p className="whitespace-pre-line border-b border-border bg-primary/5 px-4 py-3 text-sm font-semibold">
          Missão: {mission}
        </p>
      )}

      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        aria-label="Editor de código"
        className="min-h-[220px] w-full resize-y bg-background p-4 font-mono text-sm leading-6 text-foreground outline-none"
      />

      {doc && (
        <iframe
          key={frameKey}
          ref={iframeRef}
          title="Ambiente isolado de execução"
          sandbox="allow-scripts"
          srcDoc={doc}
          className="h-0 w-0 border-0"
          aria-hidden="true"
        />
      )}

      {(running || output !== null) && (
        <div
          className={cn(
            "border-t border-border px-4 py-3 font-mono text-xs leading-5",
            status === "passed" && "bg-success/10 text-success",
            (status === "failed" || status === "error") && "bg-destructive/10 text-destructive",
            (status === "running" || status === "done" || status === "idle") && "bg-secondary/30 text-muted-foreground",
          )}
        >
          {running ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              {isPython ? "Carregando o Python (Pyodide) e executando…" : "Executando no ambiente isolado…"}
            </span>
          ) : (
            <>
              <span className="mb-1 flex items-center gap-1.5 font-sans font-bold">
                {status === "passed" && (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Missão cumprida — saída correta!
                  </>
                )}
                {status === "failed" && (
                  <>
                    <XCircle className="h-4 w-4" /> Saída diferente da esperada. Esperado:
                    <code className="ml-1 rounded bg-background/60 px-1.5 py-0.5">{expectedOutput}</code>
                  </>
                )}
                {status === "error" && (
                  <>
                    <CircleAlert className="h-4 w-4" /> Não rodou
                  </>
                )}
                {status === "done" && "Saída do programa:"}
              </span>
              <pre className="whitespace-pre-wrap break-words">{output || "(nenhuma saída)"}</pre>
            </>
          )}
        </div>
      )}

      <p className="border-t border-border bg-secondary/20 px-4 py-2 text-[11px] text-muted-foreground">
        O código roda num iframe isolado (sandbox sem acesso a esta página), com interrupção por tempo limite.
        {isPython ? " Na primeira execução o Python carrega via Pyodide (pode levar alguns segundos)." : ""}
      </p>
    </div>
  );
}
