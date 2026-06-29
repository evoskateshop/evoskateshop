import { getDashboardStats } from "@/actions/admin";
import { DollarSign, Archive, AlertTriangle, CheckCircle, Receipt, ArrowRight } from "lucide-react";
import Link from "next/link";

export const revalidate = 0; // Dynamic dashboard (no cache)

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Page Header */}
      <div className="flex flex-col gap-1 border-b border-zinc-900 pb-4">
        <h1 className="font-display text-xl sm:text-2xl font-black uppercase text-white tracking-tight flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-green-500"></span>
          Painel de Comando (Dashboard)
        </h1>
        <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">
          Métricas de controle e alertas críticos da espaçonave.
        </p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Monthly Revenue */}
        <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-5 flex flex-col gap-2 relative overflow-hidden">
          <div className="absolute right-4 top-4 text-green-500/10"><DollarSign className="h-10 w-10" /></div>
          <span className="text-zinc-600 text-[9px] uppercase tracking-wider">Faturamento Mês</span>
          <span className="text-lg font-black text-green-400 font-display">
            R$ {stats.totalRevenue.toFixed(2)}
          </span>
          <div className="flex justify-between text-[9px] text-zinc-500 font-mono mt-2 pt-2 border-t border-zinc-900/50">
            <span>Online: R$ {stats.onlineRevenue.toFixed(2)}</span>
            <span>Manual: R$ {stats.manualRevenue.toFixed(2)}</span>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-5 flex flex-col gap-2 relative overflow-hidden">
          <div className="absolute right-4 top-4 text-amber-500/10"><AlertTriangle className="h-10 w-10" /></div>
          <span className="text-zinc-600 text-[9px] uppercase tracking-wider">Estoque Baixo (≤ 3)</span>
          <span className="text-lg font-black text-amber-400 font-display">
            {stats.lowStockCount} itens
          </span>
          <span className="text-[9px] text-zinc-500 font-mono mt-2 pt-2 border-t border-zinc-900/50">
            Necessitam de reabastecimento.
          </span>
        </div>

        {/* Out of Stock Alerts */}
        <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-5 flex flex-col gap-2 relative overflow-hidden">
          <div className="absolute right-4 top-4 text-red-500/10"><AlertTriangle className="h-10 w-10" /></div>
          <span className="text-zinc-600 text-[9px] uppercase tracking-wider">Estoque Esgotado</span>
          <span className="text-lg font-black text-red-400 font-display">
            {stats.outOfStockCount} itens
          </span>
          <span className="text-[9px] text-zinc-500 font-mono mt-2 pt-2 border-t border-zinc-900/50">
            Aparecem como indisponíveis no catálogo.
          </span>
        </div>

        {/* Brand/Acervo indicators */}
        <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-5 flex flex-col gap-2 relative overflow-hidden">
          <div className="absolute right-4 top-4 text-green-400/10"><Archive className="h-10 w-10" /></div>
          <span className="text-zinc-600 text-[9px] uppercase tracking-wider">Acervo & Originals</span>
          <span className="text-lg font-black text-zinc-300 font-display">
            {stats.acervoCount} / {stats.originalsCount}
          </span>
          <div className="flex justify-between text-[9px] text-zinc-500 font-mono mt-2 pt-2 border-t border-zinc-900/50">
            <span>Vitrine: {stats.vitrineCount}</span>
            <span>Histórico: {stats.acervoCount}</span>
          </div>
        </div>
      </div>

      {/* Main dashboard content columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Recent orders and sales */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          
          {/* E-Commerce Orders */}
          <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
              <h3 className="font-display text-xs font-black uppercase text-white flex items-center gap-2">
                <Receipt className="h-4 w-4 text-green-400" /> Pedidos Online Recentes
              </h3>
              <Link href="/admin/pedidos" className="text-zinc-500 hover:text-green-400 text-[9px] flex items-center gap-1">
                VER TODOS <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {stats.recentOrders.length > 0 ? (
              <div className="flex flex-col gap-2 font-mono text-[10px]">
                {stats.recentOrders.map((order: any) => (
                  <div key={order.id} className="flex items-center justify-between p-3 rounded border border-zinc-900/50 bg-zinc-950/60">
                    <div className="flex flex-col gap-1">
                      <span className="text-white font-bold">{order.customer?.name || "Terrestre Anônimo"}</span>
                      <span className="text-zinc-600 text-[9px]">{new Date(order.created_at).toLocaleString("pt-BR")}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-green-400">R$ {Number(order.total_amount).toFixed(2)}</span>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${
                        order.status_payment === "pago" ? "bg-green-500 text-black" : "bg-zinc-900 text-zinc-500"
                      }`}>
                        {order.status_payment.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-zinc-600 text-[10px] text-center py-6">Nenhum pedido online detectado nesta órbita.</p>
            )}
          </div>

          {/* Manual Sales Counter */}
          <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
              <h3 className="font-display text-xs font-black uppercase text-white flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-400" /> Vendas Físicas Recentes
              </h3>
              <Link href="/admin/pedidos?tab=manual" className="text-zinc-500 hover:text-green-400 text-[9px] flex items-center gap-1">
                VER TODAS <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {stats.recentManualSales.length > 0 ? (
              <div className="flex flex-col gap-2 font-mono text-[10px]">
                {stats.recentManualSales.map((sale: any) => (
                  <div key={sale.id} className="flex items-center justify-between p-3 rounded border border-zinc-900/50 bg-zinc-950/60">
                    <div className="flex flex-col gap-1">
                      <span className="text-white font-bold">{sale.customer_name || "Cliente Balcão"}</span>
                      <span className="text-zinc-600 text-[9px]">{new Date(sale.created_at).toLocaleString("pt-BR")}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-green-400">R$ {Number(sale.total_amount).toFixed(2)}</span>
                      <span className="px-2 py-0.5 rounded text-[8px] font-bold bg-zinc-900 text-zinc-400">
                        {sale.payment_method.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-zinc-600 text-[10px] text-center py-6">Nenhuma venda manual registrada no dia.</p>
            )}
          </div>

        </div>

        {/* Right Side: Stock Alerts detail panel */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
            <h3 className="font-display text-xs font-black uppercase text-zinc-400 border-b border-zinc-900 pb-3">
              Alertas de Suprimento
            </h3>

            {stats.lowStockAlerts.length > 0 || stats.outOfStockAlerts.length > 0 ? (
              <div className="flex flex-col gap-3 font-mono text-[9px] max-h-[360px] overflow-y-auto pr-1">
                {/* Out of stock list */}
                {stats.outOfStockAlerts.map((variant: any) => (
                  <div key={variant.id} className="flex items-center justify-between border-b border-zinc-900/50 pb-2 last:border-0">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-red-400 font-bold">{variant.product.name}</span>
                      <span className="text-zinc-600">Tam/Cor: {variant.size || variant.color || "Único"}</span>
                    </div>
                    <span className="text-red-500 font-bold bg-red-950/20 border border-red-950/30 px-1.5 py-0.5 rounded">
                      ESGOTADO
                    </span>
                  </div>
                ))}

                {/* Low stock list */}
                {stats.lowStockAlerts.map((variant: any) => (
                  <div key={variant.id} className="flex items-center justify-between border-b border-zinc-900/50 pb-2 last:border-0">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-amber-400 font-bold">{variant.product.name}</span>
                      <span className="text-zinc-600">Tam/Cor: {variant.size || variant.color || "Único"}</span>
                    </div>
                    <span className="text-amber-500 font-bold bg-amber-950/20 border border-amber-950/30 px-1.5 py-0.5 rounded">
                      CRÍTICO: {variant.stock_total} UN
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-zinc-600 text-[10px] text-center py-6">Nenhum alerta de estoque pendente. Carga estabilizada.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
