"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { KeyRound, Mail, Sparkles, AlertCircle } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg("Credenciais inválidas. Tente novamente.");
        setIsLoading(false);
        return;
      }

      // Check role in profiles table
      const { data: profile } = await supabase
        .from("profiles")
        .select("is_admin")
        .eq("id", data.user.id)
        .single();

      if (!profile || !profile.is_admin) {
        await supabase.auth.signOut();
        setErrorMsg("Acesso negado. Usuário não autorizado.");
        setIsLoading(false);
        return;
      }

      // Redirect to dashboard
      router.push("/admin/dashboard");
      router.refresh();
    } catch (err) {
      console.error(err);
      setErrorMsg("Erro de conexão com o banco de dados.");
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="flex flex-col gap-4 font-mono text-xs w-full max-w-sm">
      <div className="flex flex-col gap-2">
        <label className="text-zinc-500 uppercase text-[9px] tracking-wider flex items-center gap-1.5">
          <Mail className="h-3.5 w-3.5" /> E-mail Terrestre
        </label>
        <Input
          type="email"
          required
          placeholder="admin@evolutionskateshop.com.br"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="bg-zinc-950 border-zinc-800 h-10 text-white focus:border-green-500"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-zinc-500 uppercase text-[9px] tracking-wider flex items-center gap-1.5">
          <KeyRound className="h-3.5 w-3.5" /> Código de Entrada (Senha)
        </label>
        <Input
          type="password"
          required
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="bg-zinc-950 border-zinc-800 h-10 text-white focus:border-green-500"
        />
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2 text-[10px] text-red-500 leading-normal bg-red-950/10 border border-red-950/30 p-3 rounded">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <Button
        type="submit"
        disabled={isLoading}
        className="bg-green-500 hover:bg-green-400 text-black font-mono font-bold tracking-tight h-10 w-full mt-2"
      >
        {isLoading ? "Validando Chave de Acesso..." : "Iniciar Painel Operacional"}
      </Button>
    </form>
  );
}
