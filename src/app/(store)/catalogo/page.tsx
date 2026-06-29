import { getProducts, getCategories } from "@/actions/products";
import { getSiteSettings } from "@/actions/admin";
import { SiteHeader } from "@/components/store/site-header";
import { SiteFooter } from "@/components/store/site-footer";
import { ProductCard } from "@/components/store/product-card";
import Link from "next/link";

interface CatalogPageProps {
  searchParams: Promise<{
    category?: string;
    brand?: string;
    search?: string;
    status?: string;
    sort?: "price_asc" | "price_desc" | "newest" | "sold_desc";
  }>;
}

export const revalidate = 0; // Dynamic catalog page (no cache)

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const params = await searchParams;
  const activeCategory = params.category;
  const activeStatus = params.status;
  const activeSearch = params.search;
  const activeSort = params.sort || "newest";

  // Parallel fetches
  const [
    settings,
    categories,
    { data: products },
  ] = await Promise.all([
    getSiteSettings(),
    getCategories(),
    getProducts({
      categorySlug: activeCategory,
      brandSlug: params.brand,
      search: activeSearch,
      status: activeStatus,
      orderBy: activeSort,
    }),
  ]);

  const storePhone = settings.store_phone || "5513996721133";
  const storeHours = settings.store_hours || "Segunda a Sábado das 10h às 19h";
  const storeAddress = settings.store_address || "Rua Euclides da Cunha, 122, Gonzaga, Santos-SP";

  // Sorting labels for display
  const sortingOptions = [
    { value: "newest", label: "Lançamentos" },
    { value: "price_asc", label: "Menor Preço" },
    { value: "price_desc", label: "Maior Preço" },
    { value: "sold_desc", label: "Mais Procurados" },
  ];

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-green-500 selection:text-black">
      {/* Header */}
      <SiteHeader storePhone={storePhone} topBarText={settings.top_bar_text} />

      <main className="mx-auto max-w-7xl w-full px-4 py-12 sm:px-6 lg:px-8 flex-1 flex flex-col gap-10">
        
        {/* Title and Controls Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-900 pb-6">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-3xl font-black uppercase tracking-tight text-white flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-green-500"></span>
              Carga do Catálogo
            </h1>
            <p className="font-mono text-[10px] text-zinc-500">
              {products.length} itens detectados na órbita de Santos.
            </p>
          </div>

          {/* Search/Sort Controls */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Sorting pill selector */}
            <div className="flex items-center gap-1.5 rounded-md border border-zinc-900 bg-zinc-950 p-1">
              {sortingOptions.map((opt) => {
                const isActive = activeSort === opt.value;
                const searchParamsObj = new URLSearchParams();
                if (activeCategory) searchParamsObj.set("category", activeCategory);
                if (activeStatus) searchParamsObj.set("status", activeStatus);
                if (activeSearch) searchParamsObj.set("search", activeSearch);
                searchParamsObj.set("sort", opt.value);

                return (
                  <Link
                    key={opt.value}
                    href={`/catalogo?${searchParamsObj.toString()}`}
                    className={`rounded px-2.5 py-1 font-mono text-[9px] tracking-wide uppercase transition-colors ${
                      isActive
                        ? "bg-green-500 text-black font-bold"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    {opt.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Catalog Body with Filters and Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Sidebar Filters (Desktop) */}
          <aside className="lg:col-span-3 flex flex-col gap-6 p-4 rounded-lg border border-zinc-950 bg-zinc-950/20">
            {/* Category Filter */}
            <div className="flex flex-col gap-3">
              <h3 className="font-display text-xs font-black uppercase tracking-wider text-zinc-400">Categorias</h3>
              <div className="flex flex-col gap-1.5 font-mono text-[10px]">
                <Link
                  href="/catalogo"
                  className={`hover:text-green-400 py-1 transition-colors ${
                    !activeCategory ? "text-green-400 font-bold" : "text-zinc-500"
                  }`}
                >
                  TODOS OS PRODUTOS
                </Link>
                {categories.map((cat) => {
                  const isActive = activeCategory === cat.slug;
                  return (
                    <Link
                      key={cat.id}
                      href={`/catalogo?category=${cat.slug}${activeStatus ? `&status=${activeStatus}` : ""}${
                        activeSort ? `&sort=${activeSort}` : ""
                      }`}
                      className={`hover:text-green-400 py-1 transition-colors ${
                        isActive ? "text-green-400 font-bold" : "text-zinc-500"
                      }`}
                    >
                      {cat.name.toUpperCase()}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Status Flags Filter */}
            <div className="flex flex-col gap-3 pt-4 border-t border-zinc-900/50">
              <h3 className="font-display text-xs font-black uppercase tracking-wider text-zinc-400">Status</h3>
              <div className="flex flex-col gap-1.5 font-mono text-[10px]">
                <Link
                  href={`/catalogo${activeCategory ? `?category=${activeCategory}` : ""}`}
                  className={`hover:text-green-400 py-1 transition-colors ${
                    !activeStatus ? "text-green-400 font-bold" : "text-zinc-500"
                  }`}
                >
                  TODOS OS STATUS
                </Link>
                <Link
                  href={`/catalogo?status=ultimas_unidades${activeCategory ? `&category=${activeCategory}` : ""}`}
                  className={`hover:text-green-400 py-1 transition-colors ${
                    activeStatus === "ultimas_unidades" ? "text-green-400 font-bold" : "text-zinc-500"
                  }`}
                >
                  ÚLTIMAS UNIDADES
                </Link>
                <Link
                  href={`/catalogo?status=vitrine${activeCategory ? `&category=${activeCategory}` : ""}`}
                  className={`hover:text-green-400 py-1 transition-colors ${
                    activeStatus === "vitrine" ? "text-green-400 font-bold" : "text-zinc-500"
                  }`}
                >
                  SOMENTE VITRINE
                </Link>
                <Link
                  href={`/catalogo?status=acervo${activeCategory ? `&category=${activeCategory}` : ""}`}
                  className={`hover:text-green-400 py-1 transition-colors ${
                    activeStatus === "acervo" ? "text-green-400 font-bold" : "text-zinc-500"
                  }`}
                >
                  ACERVO HISTÓRICO
                </Link>
              </div>
            </div>
          </aside>

          {/* Right Product Grid */}
          <div className="lg:col-span-9">
            {products && products.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center border border-zinc-900 rounded-lg p-20 text-center bg-zinc-950/20">
                <p className="font-mono text-xs text-zinc-500">Nenhum produto em órbita corresponde aos filtros selecionados.</p>
                <Link
                  href="/catalogo"
                  className="mt-4 inline-flex h-9 items-center justify-center rounded border border-zinc-800 bg-zinc-950 px-4 font-mono text-[10px] text-zinc-400 hover:text-green-400"
                >
                  Limpar Filtros
                </Link>
              </div>
            )}
          </div>
          
        </div>

      </main>

      {/* Footer */}
      <SiteFooter
        storeAddress={storeAddress}
        storeHours={storeHours}
        instagramUrl={settings.instagram_url}
        facebookUrl={settings.facebook_url}
      />
    </div>
  );
}
