import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Heart, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

export const Route = createFileRoute("/_authenticated/feed")({
  head: () => ({ meta: [{ title: "Feed — NerdQuest" }] }),
  component: FeedPage,
});

function FeedPage() {
  const { userId } = Route.useRouteContext();
  const qc = useQueryClient();
  const [txt, setTxt] = useState("");
  const [sending, setSending] = useState(false);

  const { data: posts, isLoading } = useQuery({
    queryKey: ["posts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("posts")
        .select("*, profiles!inner(username, display_name, avatar_url, nivel)")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
  });

  const { data: myLikes } = useQuery({
    queryKey: ["my_likes", userId],
    queryFn: async () => {
      const { data } = await supabase.from("post_likes").select("post_id").eq("user_id", userId);
      return new Set((data ?? []).map(d => d.post_id));
    },
  });

  useEffect(() => {
    const ch = supabase
      .channel("feed_posts")
      .on("postgres_changes", { event: "*", schema: "public", table: "posts" }, () => {
        qc.invalidateQueries({ queryKey: ["posts"] });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "post_likes" }, () => {
        qc.invalidateQueries({ queryKey: ["posts"] });
        qc.invalidateQueries({ queryKey: ["my_likes"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);

  async function publicar() {
    if (!txt.trim() || txt.length > 500) return;
    setSending(true);
    const { error } = await supabase.from("posts").insert({ user_id: userId, conteudo: txt.trim() });
    setSending(false);
    if (error) { toast.error(error.message); return; }
    setTxt("");
    toast.success("Publicado!");
  }

  async function toggleLike(postId: string, liked: boolean) {
    if (liked) {
      await supabase.from("post_likes").delete().eq("post_id", postId).eq("user_id", userId);
    } else {
      await supabase.from("post_likes").insert({ post_id: postId, user_id: userId });
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-black">Feed</h1>
        <p className="text-sm text-muted-foreground">Compartilhe seus progressos com a comunidade.</p>
      </div>

      <Card className="p-4">
        <Textarea value={txt} onChange={e => setTxt(e.target.value)} maxLength={500}
          placeholder="Compartilhe uma conquista, dúvida ou dica…" className="min-h-20 resize-none border-none focus-visible:ring-0" />
        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>{txt.length}/500</span>
          <Button size="sm" onClick={publicar} disabled={sending || !txt.trim()} className="bg-gradient-primary font-bold">
            {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            Publicar
          </Button>
        </div>
      </Card>

      {isLoading && <p className="text-center text-sm text-muted-foreground">Carregando…</p>}

      {posts?.map((p: any) => {
        const liked = myLikes?.has(p.id) ?? false;
        return (
          <Card key={p.id} className="p-4 animate-fade-in">
            <div className="mb-2 flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-primary font-black text-primary-foreground">
                {(p.profiles?.display_name || p.profiles?.username || "?")[0].toUpperCase()}
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold">{p.profiles?.display_name || p.profiles?.username}</p>
                <p className="text-xs text-muted-foreground">
                  Nv {p.profiles?.nivel} · {formatDistanceToNow(new Date(p.created_at), { addSuffix: true, locale: ptBR })}
                </p>
              </div>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{p.conteudo}</p>
            <div className="mt-3 flex items-center gap-1">
              <Button size="sm" variant="ghost" onClick={() => toggleLike(p.id, liked)} className={liked ? "text-destructive" : ""}>
                <Heart className={`mr-1 h-4 w-4 ${liked ? "fill-current" : ""}`} />
                {p.likes_count}
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
