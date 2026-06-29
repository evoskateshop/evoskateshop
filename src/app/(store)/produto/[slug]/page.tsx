import { getProductBySlug, getProducts } from "@/actions/products";
import { getSiteSettings } from "@/actions/admin";
import { SiteHeader } from "@/components/store/site-header";
import { SiteFooter } from "@/components/store/site-footer";
import { ProductDetails } from "@/components/store/product-details";
import { ProductCard } from "@/components/store/product-card";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const revalidate = 60; // Cache product details for 1 minute

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  // 1. Fetch Product details
  const { data: product, error } = await getProductBySlug(slug);

  if (error || !product) {
    notFound();
  }

  // 2. Parallel fetches for settings and related products in same category
  const [settings, { data: relatedProducts }] = await Promise.all([
    getSiteSettings(),
    getProducts({
      categorySlug: product.category?.slug,
      limit: 4,
    }),
  ]);

  const storePhone = settings.store_phone || "5513996721133";
  const storeHours = settings.store_hours || "Segunda a Sábado das 10h às 19h";
  const storeAddress = settings.store_address || "Rua Euclides da Cunha, 122, Gonzaga, Santos-SP";

  // Filter out the current product from related products
  const filteredRelated = (relatedProducts || []).filter((p) => p.id !== product.id);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-green-500 selection:text-black">
      {/* Header */}
      <SiteHeader storePhone={storePhone} topBarText={settings.top_bar_text} />

      <main className="mx-auto max-w-5xl w-full px-4 py-12 sm:px-6 lg:px-8 flex-1 flex flex-col gap-12">
        {/* Back Link */}
        <div>
          <Link
            href="/catalogo"
            className="inline-flex items-center gap-2 font-mono text-[10px] text-zinc-500 hover:text-green-400 tracking-wider uppercase transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Voltar ao Catálogo
          </Link>
        </div>

        {/* Product Details Section (Interactive Client Component) */}
        <ProductDetails product={product} />

        {/* Related Products Section */}
        {filteredRelated.length > 0 && (
          <section className="flex flex-col gap-6 pt-12 border-t border-zinc-900 mt-12">
            <h2 className="font-display text-xl font-black uppercase tracking-tight text-white flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
              Outros Suprimentos em Órbita
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {filteredRelated.map((relatedProd) => (
                <ProductCard key={relatedProd.id} product={relatedProd} />
              ))}
            </div>
          </section>
        )}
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
