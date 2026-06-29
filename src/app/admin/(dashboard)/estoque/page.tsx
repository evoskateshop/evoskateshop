import { getInventoryMovements } from "@/actions/inventory";
import { getProducts } from "@/actions/products";
import { StockAdjustmentForm } from "@/components/admin/stock-adjustment-form";
import { Receipt, History, LayoutGrid } from "lucide-react";

export const revalidate = 0; // Dynamic inventory management (no cache)

export default async function AdminInventoryPage() {
  // Fetch movements and all products (including hidden ones for inventory management)
  const [movements, { data: products }] = await Promise.all([
    getInventoryMovements({ limit: 30 }),
    getProducts({ limit: 100 }), // large limit to display all products in dropdown
  ]);

  // Group variant details for table display helper
  const getVariantLabel = (move: any) => {
    if (!move.variant) return "Desconhecido";
    const pName = move.variant.product?.name || "Deletado";
    const label = [move.variant.size, move.variant.color].filter(Boolean).join(" / ") || "Único";
    return `${pName} (${label})`;
  };

  const getMovementTypeBadge = (type: string) => {
    switch (type) {
      case "entrada":
        return "bg-green-950 text-green-400 border border-green-900/50";
      case "venda_online":
      case "venda_manual":
        return "bg-zinc-900 text-zinc-400 border border-zinc-800";
      case "reserva":
        return "bg-amber-950/20 text-amber-500 border border-amber-900/30";
      case "perda":
        return "bg-red-950/30 text-red-400 border border-red-900/20";
      default:
        return "bg-zinc-900 text-zinc-600";
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Page Header */}
      <div className="flex flex-col gap-1 border-b border-zinc-900 pb-4">
        <h1 className="font-display text-xl sm:text-2xl font-black uppercase text-white tracking-tight flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-green-500"></span>
          Movimentações & Ajuste de Estoque
        </h1>
        <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">
          Auditoria completa de entradas, reservas e saídas de suprimento.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Stock adjustment controls */}
        <div className="lg:col-span-4">
          <StockAdjustmentForm products={products || []} />
        </div>

        {/* Right Side: Movements Log table */}
        <div className="lg:col-span-8 rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
          <h3 className="font-display text-xs font-black uppercase text-white border-b border-zinc-900 pb-3 flex items-center gap-2">
            <History className="h-4 w-4 text-green-400" /> Histórico de Lançamentos Recentes
          </h3>

          {movements && movements.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-[10px]">
                <thead>
                  <tr className="border-b border-zinc-900 text-zinc-500 uppercase tracking-wider text-[8px]">
                    <th className="pb-3 font-semibold">Data / Hora</th>
                    <th className="pb-3 font-semibold">Tipo</th>
                    <th className="pb-3 font-semibold">Item / Variação</th>
                    <th className="pb-3 font-semibold text-right">Qtd</th>
                    <th className="pb-3 font-semibold">Operador</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900/50">
                  {movements.map((move) => (
                    <tr key={move.id} className="hover:bg-zinc-950/50">
                      <td className="py-3 text-zinc-500">
                        {new Date(move.created_at).toLocaleString("pt-BR")}
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${getMovementTypeBadge(move.type)}`}>
                          {move.type}
                        </span>
                      </td>
                      <td className="py-3 text-zinc-300 max-w-[200px] truncate" title={getVariantLabel(move)}>
                        {getVariantLabel(move)}
                      </td>
                      <td className={`py-3 text-right font-bold ${
                        move.type === "entrada" || move.type === "devolucao" ? "text-green-400" : "text-zinc-400"
                      }`}>
                        {move.type === "entrada" || move.type === "devolucao" ? `+${move.quantity}` : `-${move.quantity}`}
                      </td>
                      <td className="py-3 text-zinc-600 truncate max-w-[80px]" title={move.created_by || "sistema"}>
                        {move.created_by || "sistema"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-zinc-600 text-[10px] text-center py-10">Nenhum lançamento no histórico.</p>
          )}
        </div>

      </div>
    </div>
  );
}
