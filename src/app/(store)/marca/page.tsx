import { getProducts } from "@/actions/products";
import { getSiteSettings } from "@/actions/admin";
import { SiteHeader } from "@/components/store/site-header";
import { SiteFooter } from "@/components/store/site-footer";
import { ProductCard } from "@/components/store/product-card";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

export const revalidate = 60;

export default async function BrandPage() {
  // Parallel fetches
  const [
    settings,
    { data: products },
  ] = await Promise.all([
    getSiteSettings(),
    getProducts({ isOriginals: true, limit: 8 }),
  ]);

  const storePhone = settings.store_phone || "5513996721133";
  const storeHours = settings.store_hours || "Segunda a Sábado das 10h às 19h";
  const storeAddress = settings.store_address || "Rua Euclides da Cunha, 122, Gonzaga, Santos-SP";

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-green-500 selection:text-black">
      {/* Header */}
      <SiteHeader storePhone={storePhone} topBarText={settings.top_bar_text} />

      <main className="mx-auto max-w-5xl w-full px-4 py-16 sm:px-6 lg:px-8 flex-1 flex flex-col gap-16">
        
        {/* Title */}
        <div className="flex flex-col gap-2 border-b border-zinc-900 pb-6">
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-white flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-green-500"></span>
            Evolution Originals
          </h1>
          <p className="font-mono text-[10px] text-zinc-500">
            Nossos drops autorais e manifesto de marca própria.
          </p>
        </div>

        {/* Manifesto Section */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center border border-zinc-900 rounded-lg p-6 sm:p-10 bg-zinc-950/40 relative overflow-hidden">
          <div className="flex flex-col gap-4">
            <span className="font-mono text-[9px] tracking-widest text-green-400 font-bold uppercase flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> Manifesto Alienígena
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-black uppercase text-white leading-snug">
              Cultura Skate sem Fronteiras Terrestres
            </h2>
            <div className="font-mono text-xs text-zinc-500 flex flex-col gap-3 leading-relaxed">
              <p>
                A Evolution não é só um canal de revenda. Desde 1999, mantemos a chama do skate acesa produzindo peças e vestuários autênticos sob nossa marca própria.
              </p>
              <p>
                Nossos drops são limitados e focados em durabilidade para a sessão e estilo para a rua. Tudo feito no Brasil, inspirado pela atitude underground e cultura de Santos.
              </p>
            </div>
          </div>
          
          <div className="relative border border-zinc-900 bg-zinc-950 rounded p-6 flex flex-col gap-4 font-mono">
            <div className="text-[10px] text-zinc-600 border-b border-zinc-900 pb-2 flex justify-between">
              <span>STATUS: ORBITAL DROPS</span>
              <span>LOTE #99</span>
            </div>
            <p className="text-xs text-zinc-400 italic">
              "Para terrestres que não se encaixam em moldes pré-fabricados. Nosso manifesto é o asfalto."
            </p>
            <div className="mt-4 pt-4 border-t border-zinc-900 flex items-center justify-between text-[10px] text-green-400 font-bold">
              <span>MANIFESTO DESDE 1999</span>
              <span>SANTOS-SP</span>
            </div>
          </div>
        </section>

        {/* Products Grid */}
        <section className="flex flex-col gap-8">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
            <h2 className="font-display text-xl font-black uppercase tracking-tight text-white flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
              Suprimentos Autoriais Disponíveis
            </h2>
            <Link
              href="/catalogo?category=evolution-originals"
              className="font-mono text-[10px] tracking-wider text-zinc-500 hover:text-green-400 flex items-center gap-1 transition-colors"
            >
              VER TODOS <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {products && products.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center border border-zinc-900 rounded-lg p-20 text-center bg-zinc-950/20">
              <p className="font-mono text-xs text-zinc-500">Nenhum drop disponível no momento. Fique atento às nossas antenas.</p>
            </div>
          )}
        </section>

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
