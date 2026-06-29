import { getCategories, getBrands } from "@/actions/products";
import { createClient } from "@/lib/supabase/server";
import { Product } from "@/types";
import { ProductEditorForm } from "@/components/admin/product-editor-form";
import { notFound } from "next/navigation";

interface ProductEditorPageProps {
  params: Promise<{
    id: string;
  }>;
}

export const revalidate = 0; // Dynamic editor page (no cache)

export default async function AdminProductEditorPage({ params }: ProductEditorPageProps) {
  const { id } = await params;
  const isNew = id === "novo";

  const supabase = await createClient();

  // Parallel fetches
  const [categories, brands, productRes] = await Promise.all([
    getCategories(),
    getBrands(),
    isNew
      ? Promise.resolve({ data: null, error: null })
      : supabase
          .from("products")
          .select(`
            *,
            variants:product_variants(*),
            images:product_images(*)
          `)
          .eq("id", id)
          .single(),
  ]);

  if (!isNew && (productRes.error || !productRes.data)) {
    notFound();
  }

  const product = productRes.data as unknown as Product | null;

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Page Header */}
      <div className="flex flex-col gap-1 border-b border-zinc-900 pb-4">
        <h1 className="font-display text-xl sm:text-2xl font-black uppercase text-white tracking-tight flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-green-500"></span>
          {isNew ? "Cadastrar Suprimento" : "Editar Suprimento"}
        </h1>
        <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">
          {isNew ? "Lançamento de lote inédito" : `Alteração de dados do registro: ${id}`}
        </p>
      </div>

      {/* Editor Form (Client component) */}
      <ProductEditorForm
        product={product}
        categories={categories || []}
        brands={brands || []}
      />
    </div>
  );
}
