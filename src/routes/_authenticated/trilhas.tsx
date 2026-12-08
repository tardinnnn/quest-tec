import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BookOpen, Search } from "lucide-react";
import { TrilhaCard } from "@/components/trilha-ui";
import { GRUPOS_TRILHA, grupoDaTrilha, type GrupoTrilha } from "@/lib/carreiras";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/trilhas")({
  head: () => ({
    meta: [
      { title: "Todas as trilhas — NerdQuest" },
      { name: "description", content: "Veja todas as trilhas de estudo disponíveis no NerdQuest." },
    ],
  }),
  component: TrilhasPage,
});

function TrilhasPage() {
  const [busca, setBusca] = useState("");
  const [grupo, setGrupo] = useState<GrupoTrilha | "todas">("todas");
  const { data: trilhas, isLoading, isError } = useQuery({
    queryKey: ["trilhas"],
    queryFn: async () => {
      const { data, error } = await supabase.from("trilhas").select("*").eq("ativo", true).order("ordem");
      if (error) throw error;
      return data;
    },
  });

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return (trilhas ?? []).filter((t: any) => {
      const bateGrupo = grupo === "todas" || grupoDaTrilha(t.slug) === grupo;
      const bateBusca =
        !q ||
        `${t.titulo} ${t.descricao ?? ""}`.toLowerCase().includes(q);
      return bateGrupo && bateBusca;
    });
  }, [trilhas, busca, grupo]);

  return (
    <div className="space-y-5">
      <h1 className="flex items-center gap-2 text-2xl font-black">
        <BookOpen className="h-6 w-6 text-success" /> Suas Trilhas
      </h1>

      <div className="space-y-3">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar trilha (ex.: Python, SQL, Docker)…"
            className="w-full rounded-xl border border-border bg-secondary/40 py-2.5 pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/50"
            aria-label="Buscar trilha"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {GRUPOS_TRILHA.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGrupo(g.id)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-bold transition",
                grupo === g.id
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground",
              )}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>
      {isLoading && <p className="py-8 text-center text-sm text-muted-foreground">Carregando trilhas…</p>}
      {isError && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Não foi possível carregar as trilhas agora. Recarregue a página.
        </p>
      )}
      {!isLoading && !isError && (trilhas?.length ?? 0) === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">Nenhuma trilha disponível ainda. Volte em breve!</p>
      )}
      {!isLoading && !isError && (trilhas?.length ?? 0) > 0 && filtradas.length === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">Nada com esse filtro. Limpe a busca ou escolha outro grupo.</p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {filtradas.map((t: any) => <TrilhaCard key={t.id} trilha={t} />)}
      </div>
    </div>
  );
}
