import { getOrders } from "@/actions/orders";
import { getProducts } from "@/actions/products";
import { OrdersPanel } from "@/components/admin/orders-panel";

export const revalidate = 0; // Dynamic orders dashboard (no cache)

export default async function AdminOrdersPage() {
  const [orders, { data: products }] = await Promise.all([
    getOrders({ limit: 50 }),
    getProducts({ limit: 100 }), // Fetch products for the PDV counter dropdown
  ]);

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Page Header */}
      <div className="flex flex-col gap-1 border-b border-zinc-900 pb-4">
        <h1 className="font-display text-xl sm:text-2xl font-black uppercase text-white tracking-tight flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-green-500"></span>
          Gestão de Pedidos e Caixa (PDV)
        </h1>
        <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">
          Acompanhamento de entregas de e-commerce e fechamento de vendas físicas.
        </p>
      </div>

      {/* Orders Panel Component */}
      <OrdersPanel orders={orders || []} products={products || []} />
    </div>
  );
}
