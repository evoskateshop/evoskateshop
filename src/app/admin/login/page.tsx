import { LoginForm } from "@/components/admin/login-form";
import { Sparkles } from "lucide-react";

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4 vhs-scanline overflow-hidden relative select-none">
      {/* Glow effect */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(57,255,20,0.03)_0%,transparent_70%)]"></div>

      <div className="relative z-10 w-full max-w-sm flex flex-col items-center gap-8 bg-zinc-950/40 p-8 rounded-lg border border-zinc-900 backdrop-blur-md">
        
        {/* Logo and Titles */}
        <div className="flex flex-col items-center text-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-green-500/30 bg-green-500/5 px-3 py-1 font-mono text-[8px] font-bold tracking-widest text-green-400 uppercase">
            <Sparkles className="h-3.5 w-3.5" /> Acesso de Comando
          </span>
          <h1 className="font-display text-2xl font-black uppercase tracking-tight text-white">
            EVOLUTION<span className="text-green-500 font-mono font-normal">.OS</span>
          </h1>
          <p className="font-mono text-[9px] text-zinc-500 tracking-wider">
            Portal de Gerenciamento da Skateshop
          </p>
        </div>

        {/* Login Form */}
        <LoginForm />

      </div>

      {/* Footer info */}
      <div className="absolute bottom-6 font-mono text-[9px] text-zinc-700 tracking-wider">
        EVOLUTION SKATESHOP · SANTOS, EARTH · SINCE 1999
      </div>
    </div>
  );
}
