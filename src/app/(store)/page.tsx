import Link from "next/link";
import { getProducts, getCategories } from "@/actions/products";
import { getSiteSettings } from "@/actions/admin";
import { SiteHeader } from "@/components/store/site-header";
import { SiteFooter } from "@/components/store/site-footer";
import { ProductCard } from "@/components/store/product-card";
import { IntroVHS } from "@/components/store/intro-vhs";
import { MessageSquare, ArrowRight, Sparkles, Navigation } from "lucide-react";

export const revalidate = 60; // Revalidate page every minute

export default async function StoreHomePage() {
  // Parallel fetches for performance
  const [
    settings,
    categories,
    { data: featuredProducts },
    { data: originalsProducts },
  ] = await Promise.all([
    getSiteSettings(),
    getCategories(),
    getProducts({ isFeatured: true, limit: 8 }),
    getProducts({ isOriginals: true, limit: 4 }),
  ]);

  const headline = settings.home_headline || "A invasão começou em 1999.";
  const subheadline = settings.home_subheadline || "Estoque terrestre limitado.";
  const storePhone = settings.store_phone || "5513996721133";
  const storeHours = settings.store_hours || "Segunda a Sábado das 10h às 19h";
  const storeAddress = settings.store_address || "Rua Euclides da Cunha, 122, Gonzaga, Santos-SP";

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-green-500 selection:text-black">
      {/* Intro VHS Glitch overlay (runs on client side) */}
      <IntroVHS />

      {/* Header */}
      <SiteHeader storePhone={storePhone} topBarText={settings.top_bar_text} />

      {/* Hero Banner Section */}
      <section className="relative w-full border-b border-zinc-900 bg-zinc-950 py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Futuristic SVG background grid lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f0f0f_1px,transparent_1px),linear-gradient(to_bottom,#0f0f0f_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>

        <div className="relative mx-auto max-w-5xl text-center flex flex-col items-center gap-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-green-500/30 bg-green-500/5 px-3 py-1 font-mono text-[9px] font-bold tracking-widest text-green-400 uppercase">
            <Sparkles className="h-3 w-3 animate-spin" /> Santos Base Operacional
          </span>

          <h1 className="font-display text-4xl sm:text-7xl font-extrabold tracking-tight text-white uppercase max-w-4xl leading-[1.1]">
            {headline}
          </h1>

          <p className="font-mono text-xs sm:text-sm text-zinc-500 max-w-xl tracking-wider">
            {subheadline}
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 mt-6">
            <Link
              href="/catalogo"
              className="flex h-11 items-center justify-center gap-2 rounded bg-green-500 hover:bg-green-400 text-black font-mono font-bold text-xs tracking-tight px-6 transition-colors w-full sm:w-auto"
            >
              Abastecer Carrinho
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={`https://wa.me/${storePhone}?text=Olá%20Evolution!%20Gostaria%20de%20saber%20se%20tem%20algum%20produto%20em%20estoque.`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center justify-center gap-2 rounded border border-zinc-800 bg-zinc-950 px-6 font-mono text-zinc-400 hover:text-green-400 hover:border-green-500/30 transition-colors w-full sm:w-auto text-xs"
            >
              <MessageSquare className="h-4 w-4" />
              Chamar Tripulação
            </a>
          </div>
        </div>
      </section>

      {/* Categories Bar */}
      <section className="border-b border-zinc-900 bg-black/40 py-4 px-4 overflow-x-auto">
        <div className="mx-auto max-w-7xl flex items-center justify-center gap-3 md:gap-4 shrink-0 min-w-max">
          <Link
            href="/catalogo"
            className="rounded-full border border-zinc-800 bg-zinc-950/50 hover:border-green-500/30 px-4 py-1.5 font-mono text-[10px] tracking-wide text-zinc-400 hover:text-green-400 transition-all"
          >
            TODOS OS PRODUTOS
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/catalogo?category=${cat.slug}`}
              className="rounded-full border border-zinc-800 bg-zinc-950/50 hover:border-green-500/30 px-4 py-1.5 font-mono text-[10px] tracking-wide text-zinc-400 hover:text-green-400 transition-all"
            >
              {cat.name.toUpperCase()}
            </Link>
          ))}
        </div>
      </section>

      {/* Main Grid Content */}
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 flex-1 flex flex-col gap-16">
        
        {/* Featured Products */}
        <section className="flex flex-col gap-8">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
            <h2 className="font-display text-xl sm:text-2xl font-black uppercase tracking-tight text-white flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
              Destaques em Órbita
            </h2>
            <Link
              href="/catalogo"
              className="font-mono text-[10px] tracking-wider text-zinc-500 hover:text-green-400 flex items-center gap-1 transition-colors"
            >
              VER TODOS <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {featuredProducts && featuredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center border border-zinc-900 rounded-lg p-12 text-center bg-zinc-950/20">
              <p className="font-mono text-xs text-zinc-500">Nenhum suprimento carregado na vitrine ainda.</p>
            </div>
          )}
        </section>

        {/* Evolution Originals */}
        {originalsProducts && originalsProducts.length > 0 && (
          <section className="flex flex-col gap-8">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
              <h2 className="font-display text-xl sm:text-2xl font-black uppercase tracking-tight text-white flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-green-400"></span>
                Evolution Originals
              </h2>
              <Link
                href="/marca"
                className="font-mono text-[10px] tracking-wider text-zinc-500 hover:text-green-400 flex items-center gap-1 transition-colors"
              >
                VER MANIFESTO <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {originalsProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* Since 1999 Base Física Info Block */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 border border-zinc-900 rounded-lg bg-zinc-950/30 p-6 sm:p-10 items-center overflow-hidden relative">
          <div className="absolute right-0 top-0 h-40 w-40 bg-green-500/5 blur-3xl rounded-full"></div>
          
          <div className="lg:col-span-8 flex flex-col gap-4">
            <h3 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
              Santos, Gonzaga · Desde 1999
            </h3>
            <p className="font-mono text-xs text-zinc-500 leading-relaxed max-w-2xl">
              Somos a Evolution, uma skate shop de rua com história real na Baixada Santista. 
              Nossa espaçonave física pousou por aqui há mais de duas décadas, servindo de portal para o skate de verdade, tênis originais, peças e roupas das principais marcas do planeta.
              Estamos queimando o estoque físico restante e migrando para esta vitrine enxuta. Passa na base ou chama a tripulação no WhatsApp para tirar dúvidas.
            </p>
            <div className="flex flex-wrap items-center gap-6 mt-2 font-mono text-[10px] text-zinc-400">
              <div>📍 {storeAddress}</div>
              <div>⏰ {storeHours}</div>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-end w-full">
            <a
              href="https://maps.google.com/?q=Rua+Euclides+da+Cunha+122+Gonzaga+Santos"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center justify-center gap-2 rounded border border-zinc-800 bg-zinc-950 px-6 font-mono text-zinc-400 hover:text-green-400 hover:border-green-500/30 transition-colors w-full text-xs"
            >
              <Navigation className="h-4 w-4" />
              Ver no Mapa de Santos
            </a>
          </div>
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
