import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BookOpen } from "lucide-react";
import { TrilhaCard } from "@/components/trilha-ui";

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
  const { data: trilhas, isLoading, isError } = useQuery({
    queryKey: ["trilhas"],
    queryFn: async () => {
      const { data, error } = await supabase.from("trilhas").select("*").eq("ativo", true).order("ordem");
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="space-y-5">
      <h1 className="flex items-center gap-2 text-2xl font-black">
        <BookOpen className="h-6 w-6 text-success" /> Suas Trilhas
      </h1>
      {isLoading && <p className="py-8 text-center text-sm text-muted-foreground">Carregando trilhas…</p>}
      {isError && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Não foi possível carregar as trilhas agora. Recarregue a página.
        </p>
      )}
      {!isLoading && !isError && (trilhas?.length ?? 0) === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">Nenhuma trilha disponível ainda. Volte em breve!</p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {trilhas?.map((t: any) => <TrilhaCard key={t.id} trilha={t} />)}
      </div>
    </div>
  );
}
