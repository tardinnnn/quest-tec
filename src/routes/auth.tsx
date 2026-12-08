import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";

const searchSchema = z.object({
  mode: z.enum(["signin", "signup"]).optional().default("signin"),
});

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — NerdQuest" },
      { name: "description", content: "Entre ou crie sua conta na NerdQuest e comece seu teste gratuito de 7 dias." },
      { property: "og:title", content: "Entrar — NerdQuest" },
      { property: "og:description", content: "Comece grátis por 7 dias. Aprenda tecnologia jogando." },
    ],
  }),
  validateSearch: searchSchema,
  beforeLoad: async () => {
    // Se já logado, manda pro dashboard
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/dashboard" });
  },
  component: AuthPage,
});

function friendlyAuthError(message: string): string {
  if (/email not confirmed/i.test(message)) return "Confirme seu e-mail antes de entrar — verificamos sua caixa de entrada (e a pasta de spam).";
  if (/invalid login credentials/i.test(message)) return "E-mail ou senha inválidos.";
  if (/already registered|already exists/i.test(message)) return "Este e-mail já tem conta. Tente entrar.";
  if (/password should be/i.test(message)) return "Senha fraca demais. Use pelo menos 6 caracteres.";
  return message;
}

function AuthPage() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"signin" | "signup">(mode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => setTab(mode), [mode]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tab === "signup") {
        const parsed = z.object({
          email: z.string().email("Email inválido"),
          password: z.string().min(6, "Mínimo 6 caracteres"),
          username: z.string().min(3, "Mínimo 3").max(20).regex(/^[a-zA-Z0-9_]+$/, "Só letras, números e _"),
        }).safeParse({ email, password, username });
        if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }

        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: { username, display_name: username, timezone: tz },
          },
        });
        if (error) throw error;
        if (!data.session) {
          // Confirmação de e-mail ligada: ainda não há sessão — não fingir sucesso de login.
          toast.info("Conta criada! Confirme o e-mail que enviamos para você, depois entre com sua senha.");
          setTab("signin");
          return;
        }
        toast.success("🎉 Conta criada! Seu teste de 7 dias começou.");
        navigate({ to: "/dashboard" });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Bem-vindo de volta!");
        navigate({ to: "/dashboard" });
      }
    } catch (err) {
      toast.error(err instanceof Error ? friendlyAuthError(err.message) : "Erro de autenticação");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setLoading(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin + "/dashboard",
      });
      if (result.error) { toast.error("Falha no Google"); return; }
      if (result.redirected) return;
      navigate({ to: "/dashboard" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-md animate-fade-in">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2 text-xl font-black">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-primary glow-primary">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </span>
          <span>Nerd<span className="text-gradient-primary">Quest</span></span>
        </Link>

        <Card className="border-primary/20 bg-card/80 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-2xl">
              {tab === "signup" ? "Comece grátis" : "Bem-vindo de volta"}
            </CardTitle>
            <CardDescription>
              {tab === "signup" ? "7 dias de teste, sem cartão." : "Continue de onde parou."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 rounded-lg bg-secondary p-1 text-sm font-semibold">
              <button
                onClick={() => setTab("signin")}
                className={`rounded-md py-2 transition ${tab === "signin" ? "bg-background text-foreground" : "text-muted-foreground"}`}>
                Entrar
              </button>
              <button
                onClick={() => setTab("signup")}
                className={`rounded-md py-2 transition ${tab === "signup" ? "bg-background text-foreground" : "text-muted-foreground"}`}>
                Criar conta
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {tab === "signup" && (
                <div>
                  <Label htmlFor="username">Usuário</Label>
                  <Input id="username" value={username} onChange={e => setUsername(e.target.value)} placeholder="devnina" required />
                </div>
              )}
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="voce@exemplo.com" required />
              </div>
              <div>
                <Label htmlFor="password">Senha</Label>
                <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••" required minLength={6} />
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-gradient-primary glow-primary font-bold">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {tab === "signup" ? "Criar conta e começar" : "Entrar"}
              </Button>
            </form>

            <div className="relative py-1 text-center text-xs text-muted-foreground">
              <span className="bg-card px-2">ou</span>
              <div className="absolute inset-x-0 top-1/2 -z-10 h-px bg-border" />
            </div>

            <Button variant="outline" onClick={handleGoogle} disabled={loading} className="w-full">
              <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24"><path fill="#fff" d="M21.35 11.1H12v3.2h5.35c-.23 1.36-1.63 3.98-5.35 3.98-3.22 0-5.85-2.66-5.85-5.94s2.63-5.94 5.85-5.94c1.83 0 3.06.78 3.76 1.45l2.56-2.47C16.7 3.9 14.6 3 12 3 6.98 3 3 6.98 3 12s3.98 9 9 9c5.2 0 8.63-3.65 8.63-8.78 0-.59-.06-1.04-.13-1.12z"/></svg>
              Continuar com Google
            </Button>
          </CardContent>
        </Card>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          <Link to="/" className="hover:underline">← Voltar</Link>
        </p>
      </div>
    </div>
  );
}
