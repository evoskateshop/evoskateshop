"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useCart } from "@/hooks/use-cart";
import { SiteHeader } from "@/components/store/site-header";
import { SiteFooter } from "@/components/store/site-footer";
import { CheckCircle2, ShoppingBag, MessageSquare, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SuccessPageProps {
  searchParams: Promise<{
    order_id?: string;
    session_id?: string;
  }>;
}

export default function SuccessPage({ searchParams }: SuccessPageProps) {
  const cart = useCart();
  const params = use(searchParams);
  const orderId = params.order_id;

  // Clear local cart storage upon landing on success page
  useEffect(() => {
    cart.clearCart();
  }, []);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-green-500 selection:text-black">
      {/* Header */}
      <SiteHeader />

      <main className="mx-auto max-w-lg w-full px-4 py-20 sm:px-6 flex-1 flex flex-col justify-center items-center text-center gap-6">
        
        {/* Success Icon */}
        <div className="relative">
          <div className="absolute inset-0 bg-green-500/10 blur-xl rounded-full"></div>
          <CheckCircle2 className="h-16 w-16 text-green-400 relative z-10 animate-bounce" />
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
            Transmissão Confirmada!
          </h1>
          <p className="font-mono text-xs text-zinc-500">
            Seu pedido foi carregado nos servidores de processamento terrestres.
          </p>
        </div>

        {orderId && (
          <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-4 w-full font-mono text-xs text-zinc-400 flex flex-col gap-2">
            <div className="flex justify-between border-b border-zinc-900/50 pb-2">
              <span className="text-zinc-600">ID DO PEDIDO</span>
              <span className="text-green-400 font-bold">{orderId}</span>
            </div>
            <p className="text-[10px] text-zinc-500 leading-relaxed text-left pt-1">
              A tripulação já está preparando a separação do seu estoque. Para envios por frete fixo, fique de olho no seu WhatsApp de contato para receber o rastreio. Para retiradas no Gonzaga, aguarde a confirmação de que o produto está pronto.
            </p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full mt-4">
          <Link href="/" className="w-full sm:flex-1">
            <Button className="w-full bg-green-500 hover:bg-green-400 text-black font-mono font-bold text-xs tracking-tight h-11">
              Voltar ao Início
            </Button>
          </Link>
          <a
            href={`https://wa.me/5513996721133?text=Olá!%20Acabei%20de%20realizar%20o%20pedido%20${orderId}%20e%20gostaria%20de%20saber%20o%20status.`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full sm:flex-1 h-11 items-center justify-center gap-2 rounded border border-zinc-800 bg-zinc-950 font-mono text-xs text-zinc-400 hover:text-green-400 hover:border-green-500/30 transition-colors"
          >
            <MessageSquare className="h-4 w-4" />
            Suporte WhatsApp
          </a>
        </div>

      </main>

      {/* Footer */}
      <SiteFooter />
    </div>
  );
}
