import { getProducts } from "@/actions/products";
import { ProductsList } from "@/components/admin/products-list";

export const revalidate = 0; // Dynamic products panel (no cache)

export default async function AdminProductsPage() {
  const { data: products } = await getProducts({ limit: 100 });

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Page Header */}
      <div className="flex flex-col gap-1 border-b border-zinc-900 pb-4">
        <h1 className="font-display text-xl sm:text-2xl font-black uppercase text-white tracking-tight flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-green-500"></span>
          Inventário de Produtos
        </h1>
        <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">
          Cadastro de suprimentos terrestres, controle de preços e status de vitrine.
        </p>
      </div>

      {/* Products list table (Client component) */}
      <ProductsList initialProducts={products || []} />
    </div>
  );
}
