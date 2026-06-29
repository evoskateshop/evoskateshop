"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

export function IntroVHS() {
  const [show, setShow] = useState(false);
  const [glitchText, setGlitchText] = useState("TRANSMISSÃO INICIANDO...");

  useEffect(() => {
    // Check if intro has already been shown in this browser session
    const introSeen = localStorage.getItem("evo_intro_seen");
    if (!introSeen) {
      setShow(true);
      // Make it look like a transmission glitch
      const messages = [
        "RECEBENDO SINAL...",
        "CONEXÃO ESTABELECIDA.",
        "SANTOS, PLANETA TERRA.",
        "ESTADO DO CANAL: ATIVO",
        "SINCE 1999",
      ];
      
      let index = 0;
      const interval = setInterval(() => {
        if (index < messages.length) {
          setGlitchText(messages[index]);
          index++;
        } else {
          clearInterval(interval);
        }
      }, 700);

      // Auto close after 4 seconds
      const timeout = setTimeout(() => {
        handleClose();
      }, 4200);

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }
  }, []);

  const handleClose = () => {
    localStorage.setItem("evo_intro_seen", "true");
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black vhs-scanline select-none overflow-hidden">
      {/* Dynamic Static Noise Overlays */}
      <div className="absolute inset-0 bg-[url('/images/noise.png')] opacity-[0.04] pointer-events-none animate-[noise_0.2s_infinite]"></div>

      {/* Retro VHS Tracking Header */}
      <div className="absolute left-6 top-6 font-mono text-[10px] tracking-widest text-zinc-600 flex flex-col gap-1">
        <div>PLAY 📡</div>
        <div className="animate-pulse text-green-500/80">CHANNEL: EVO-99</div>
      </div>

      <div className="absolute right-6 top-6">
        <button
          onClick={handleClose}
          className="flex items-center gap-1 font-mono text-[9px] tracking-wider text-zinc-600 hover:text-green-400 border border-zinc-900 px-2 py-1 rounded bg-zinc-950/60"
        >
          <X className="h-3 w-3" /> PULAR INTRO
        </button>
      </div>

      {/* Main Text Content */}
      <div className="flex flex-col items-center text-center px-4 gap-4 animate-[glitch-shift_0.5s_infinite_alternate]">
        <h1 className="font-display text-4xl sm:text-6xl font-black tracking-tight text-white glow-green">
          EVOLUTION
        </h1>
        
        <div className="h-6 flex items-center justify-center">
          <p className="font-mono text-xs sm:text-sm tracking-widest text-green-400 uppercase">
            {glitchText}
          </p>
        </div>

        <div className="mt-8 font-mono text-[9px] text-zinc-700 tracking-wider">
          ESTOQUE TERRESTRE LIMITADO · SANTOS-SP
        </div>
      </div>

      {/* Tracking lines bottom */}
      <div className="absolute bottom-6 left-6 font-mono text-[10px] text-zinc-600 flex flex-col gap-1">
        <div>SP: 0:00:00</div>
        <div>LP: 0:19:99</div>
      </div>
    </div>
  );
}
