import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { gerarConteudoArsenal } from "@/lib/arsenal.functions";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Loader2, Sparkles, Wand2, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/arsenal")({
  head: () => ({
    meta: [
      { title: "Arsenal — gerador de conteúdo | NerdQuest" },
      {
        name: "description",
        content: "Cole qualquer assunto e o NerdQuest cria a trilha, incrementa uma existente e gera lições com quiz.",
      },
      { property: "og:title", content: "Arsenal — gerador de conteúdo do NerdQuest" },
      { property: "og:description", content: "Transforme qualquer assunto em trilhas e lições gamificadas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ArsenalPage,
});

type Resultado = { criouTrilha: boolean; trilhaSlug: string; trilhaTitulo: string; licoes: string[] };

function ArsenalPage() {
  const { userId } = Route.useRouteContext();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const gerar = useServerFn(gerarConteudoArsenal);

  const [assunto, setAssunto] = useState("");
  const [alvo, setAlvo] = useState<string>("auto");
  const [quantidade, setQuantidade] = useState(4);
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  const { data: roles } = useQuery({
    queryKey: ["roles", userId],
    queryFn: async () => (await supabase.from("user_roles").select("role").eq("user_id", userId)).data ?? [],
  });
  const isAdmin = (roles ?? []).some((r: any) => r.role === "admin");

  const { data: trilhas } = useQuery({
    queryKey: ["trilhas"],
    queryFn: async () => {
      const { data, error } = await supabase.from("trilhas").select("id, slug, titulo").eq("ativo", true).order("ordem");
      if (error) throw error;
      return data;
    },
  });

  async function handleGerar() {
    const texto = assunto.trim();
    if (texto.length < 3) return toast.error("Escreva ou cole um assunto primeiro.");
    if (texto.length > 4000) return toast.error("Assunto muito longo (máx. 4000 caracteres).");

    setLoading(true);
    setResultado(null);
    try {
      const r = (await gerar({
        data: {
          assunto: texto,
          modo: alvo === "auto" ? "auto" : alvo === "nova" ? "nova_trilha" : "incrementar",
          trilhaId: alvo === "auto" || alvo === "nova" ? null : alvo,
          quantidade,
        },
      })) as Resultado;
      setResultado(r);
      setAssunto("");
      qc.invalidateQueries({ queryKey: ["trilhas"] });
      qc.invalidateQueries({ queryKey: ["trilha", r.trilhaSlug] });
      toast.success(r.criouTrilha ? `Trilha "${r.trilhaTitulo}" criada!` : `"${r.trilhaTitulo}" incrementada!`);
    } catch (e: any) {
      toast.error(e?.message ?? "Não consegui gerar o conteúdo agora.");
    } finally {
      setLoading(false);
    }
  }

  if (roles !== undefined && !isAdmin) {
    return (
      <Card className="p-6 text-center">
        <h1 className="mb-2 text-xl font-black">Acesso restrito</h1>
        <p className="text-sm text-muted-foreground">
          O Arsenal gera conteúdo com IA e é reservado à equipe. Seus estudos continuam normalmente nas trilhas.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-black">
          <Wand2 className="h-6 w-6 text-primary" /> Arsenal
        </h1>
        <p className="text-sm text-muted-foreground">
          Cole qualquer assunto. Eu decido se crio uma trilha nova ou incremento uma existente — e escrevo as lições com quiz.
        </p>
      </div>

      <Card className="space-y-4 p-5">
        <div className="space-y-2">
          <Label htmlFor="assunto">Assunto, resumo, anotações ou ementa</Label>
          <Textarea
            id="assunto"
            value={assunto}
            maxLength={4000}
            rows={8}
            placeholder="Ex: Programação assíncrona em JavaScript — event loop, promises, async/await, tratamento de erros..."
            onChange={(e) => setAssunto(e.target.value)}
            className="resize-y"
          />
          <p className="text-right text-xs text-muted-foreground">{assunto.length}/4000</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Destino</Label>
            <Select value={alvo} onValueChange={setAlvo}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="auto">Automático (a IA decide)</SelectItem>
                <SelectItem value="nova">Criar nova trilha</SelectItem>
                {trilhas?.map((t: any) => (
                  <SelectItem key={t.id} value={t.id}>Incrementar: {t.titulo}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Lições a gerar: <span className="font-black text-primary">{quantidade}</span></Label>
            <Slider value={[quantidade]} min={1} max={8} step={1} onValueChange={(v) => setQuantidade(v[0])} className="pt-3" />
          </div>
        </div>

        <Button onClick={handleGerar} disabled={loading} className="w-full font-black">
          {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Gerando conteúdo...</> : <><Sparkles className="mr-2 h-4 w-4" /> Alimentar o Arsenal</>}
        </Button>
      </Card>

      {resultado && (
        <Card className="space-y-3 p-5">
          <p className="font-black">
            {resultado.criouTrilha ? "Nova trilha criada" : "Trilha incrementada"}: {resultado.trilhaTitulo}
          </p>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {resultado.licoes.map((l) => (
              <li key={l}>• {l}</li>
            ))}
          </ul>
          <Link to="/trilha/$slug" params={{ slug: resultado.trilhaSlug }}>
            <Button variant="secondary" className="font-bold">
              Abrir trilha <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </Card>
      )}
    </div>
  );
}
