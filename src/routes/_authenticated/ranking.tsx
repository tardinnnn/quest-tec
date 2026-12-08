import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Crown, Medal, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/ranking")({
  head: () => ({
    meta: [
      { title: "Ranking — NerdQuest" },
      { name: "description", content: "Ranking semanal e global dos alunos NerdQuest por XP." },
    ],
  }),
  component: RankingPage,
});

type Linha = {
  user_id: string;
  username: string;
  display_name: string | null;
  nivel: number;
  xp: number;
  licoes?: number;
};

function RankingPage() {
  const { userId } = Route.useRouteContext();
  const [aba, setAba] = useState<"semana" | "global">("semana");

  const { data: semanal, isLoading: loadingSemana, isError: erroSemana } = useQuery({
    queryKey: ["ranking_semanal"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc("ranking_semanal");
      if (error) throw error;
      return (data ?? []).map((r: any) => ({
        user_id: r.user_id,
        username: r.username,
        display_name: r.display_name,
        nivel: r.nivel,
        xp: Number(r.xp_semana ?? 0),
        licoes: Number(r.licoes_semana ?? 0),
      })) as Linha[];
    },
  });

  const { data: global, isLoading: loadingGlobal } = useQuery({
    queryKey: ["ranking_global"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, username, display_name, nivel, xp_total")
        .order("xp_total", { ascending: false })
        .limit(50);
      if (error) throw error;
      return (data ?? []).map((p: any) => ({
        user_id: p.id,
        username: p.username,
        display_name: p.display_name,
        nivel: p.nivel,
        xp: p.xp_total,
      })) as Linha[];
    },
  });

  const lista = aba === "semana" ? (erroSemana ? global : semanal) : global;
  const carregando = aba === "semana" ? loadingSemana : loadingGlobal;
  const minhaPosicao = lista?.findIndex((l) => l.user_id === userId);

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-10">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-black">
          <Trophy className="h-7 w-7 text-warning" /> Ranking
        </h1>
        <p className="mt-1 text-muted-foreground">
          {aba === "semana"
            ? "XP ganho nos últimos 7 dias. Semana nova, disputa nova."
            : "XP total acumulado de todos os tempos."}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1 text-sm font-bold">
        <Button
          variant="ghost"
          className={cn("rounded-lg", aba === "semana" && "bg-background text-foreground shadow")}
          onClick={() => setAba("semana")}
        >
          Esta semana
        </Button>
        <Button
          variant="ghost"
          className={cn("rounded-lg", aba === "global" && "bg-background text-foreground shadow")}
          onClick={() => setAba("global")}
        >
          Global
        </Button>
      </div>

      {aba === "semana" && erroSemana && (
        <p className="rounded-xl bg-warning/15 p-3 text-sm font-semibold text-warning">
          Ranking semanal indisponível no momento — mostrando o ranking global.
        </p>
      )}

      {carregando && <p className="py-8 text-center text-muted-foreground">Carregando ranking…</p>}

      {!carregando && (lista?.length ?? 0) === 0 && (
        <Card className="p-6 text-center">
          <p className="font-black">Ninguém pontuou ainda</p>
          <p className="mt-1 text-sm text-muted-foreground">Conclua uma lição hoje e inaugure esta tabela.</p>
        </Card>
      )}

      <div className="space-y-2">
        {lista?.map((u, i) => {
          const souEu = u.user_id === userId;
          return (
            <div
              key={u.user_id}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-4 py-3",
                souEu ? "border-primary/50 bg-primary/10" : "border-border bg-card/60",
                i === 0 && "border-warning/50 bg-warning/10",
              )}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-secondary font-black">
                {i === 0 ? (
                  <Crown className="h-5 w-5 text-warning" />
                ) : i === 1 ? (
                  <Medal className="h-5 w-5 text-muted-foreground" />
                ) : i === 2 ? (
                  <Medal className="h-5 w-5 text-warning/70" />
                ) : (
                  i + 1
                )}
              </span>
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-primary text-xs font-black text-primary-foreground">
                {(u.display_name || u.username || "?")[0].toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">
                  {u.display_name || u.username}
                  {souEu && <span className="ml-2 rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-bold text-primary">VOCÊ</span>}
                </p>
                <p className="text-xs text-muted-foreground">
                  Nv {u.nivel}
                  {aba === "semana" && u.licoes !== undefined ? ` · ${u.licoes} lição${u.licoes !== 1 ? "ões" : ""} na semana` : ""}
                </p>
              </div>
              <span className="shrink-0 text-sm font-black text-primary">{u.xp} XP</span>
            </div>
          );
        })}
      </div>

      {!carregando && minhaPosicao !== undefined && minhaPosicao >= 0 && (
        <p className="text-center text-sm text-muted-foreground">
          Você está em <b className="text-foreground">{minhaPosicao + 1}º</b> {aba === "semana" ? "nesta semana" : "no ranking global"}.
        </p>
      )}
    </div>
  );
}
