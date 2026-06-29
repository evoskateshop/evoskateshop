"use client";

import Link from "next/link";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShoppingBag, Search, MessageSquare, Menu, X } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { cn } from "@/lib/utils";

interface SiteHeaderProps {
  storePhone?: string;
  topBarText?: string;
}

function SearchInput({ isMobile, onCloseMenu }: { isMobile?: boolean; onCloseMenu?: () => void }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/catalogo?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push("/catalogo");
    }
    if (onCloseMenu) onCloseMenu();
  };

  if (isMobile) {
    return (
      <form onSubmit={handleSearch} className="relative mb-4">
        <input
          type="text"
          placeholder="Buscar na nave..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1 text-sm font-mono text-white outline-none focus:border-green-500"
        />
        <button type="submit" className="absolute right-3 top-3 text-zinc-600 hover:text-green-400">
          <Search className="h-4 w-4" />
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSearch} className="relative hidden lg:block">
      <input
        type="text"
        placeholder="Buscar na nave..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="h-9 w-48 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs font-mono text-white placeholder-zinc-600 outline-none transition-all focus:w-64 focus:border-green-500"
      />
      <button type="submit" className="absolute right-3 top-2.5 text-zinc-600 hover:text-green-400">
        <Search className="h-4 w-4" />
      </button>
    </form>
  );
}

export function SiteHeader({
  storePhone = "5513996721133",
  topBarText = "Últimas unidades antes do recolhimento da nave! 🛸",
}: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const cart = useCart();
  
  const totalItemsCount = cart.totalItems();

  const navLinks = [
    { href: "/catalogo", label: "Catálogo" },
    { href: "/marca", label: "Originals" },
    { href: "/catalogo?status=acervo", label: "Acervo" },
    { href: "/historia", label: "Nossa Nave" },
    { href: "/contato", label: "Base Física" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-900 bg-black/95 backdrop-blur-md">
      {/* Top Banner */}
      {topBarText && (
        <div className="w-full bg-zinc-950 py-1.5 px-4 text-center text-xs font-mono tracking-wider text-green-400 border-b border-zinc-900/50">
          <span className="inline-block animate-pulse">{topBarText}</span>
        </div>
      )}

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-zinc-400 hover:text-green-400 md:hidden"
            aria-label="Menu principal"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
          
          <Link href="/" className="flex items-center gap-2 group">
            <span className="font-display text-xl sm:text-2xl font-black tracking-tighter text-white group-hover:text-green-400 transition-colors">
              EVOLUTION<span className="text-green-500 font-mono font-normal">.OS</span>
            </span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6 font-mono text-sm tracking-wide">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-zinc-400 hover:text-green-400 hover:glow-green transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Search, Cart & WhatsApp */}
        <div className="flex items-center gap-4">
          {/* Search form desktop wrapped in Suspense */}
          <Suspense fallback={<div className="h-9 w-48 bg-zinc-950 border border-zinc-800 rounded-md animate-pulse hidden lg:block"></div>}>
            <SearchInput />
          </Suspense>

          {/* WhatsApp CTA */}
          <a
            href={`https://wa.me/${storePhone}?text=Olá%20Tripulação!%20Estou%20no%20site%20e%20gostaria%20de%20tirar%20uma%20dúvida.`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-9 items-center justify-center gap-2 rounded-md border border-zinc-800 bg-zinc-950 px-3 text-zinc-400 hover:border-green-500/30 hover:text-green-400 transition-colors"
            title="Falar com a tripulação"
          >
            <MessageSquare className="h-4 w-4" />
            <span className="hidden sm:inline font-mono text-xs">Tripulação</span>
          </a>

          {/* Cart Icon */}
          <Link
            href="/carrinho"
            className="relative flex h-9 w-9 items-center justify-center rounded-md border border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-green-500/30 hover:text-green-400 transition-all"
          >
            <ShoppingBag className="h-4 w-4" />
            {totalItemsCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-green-500 font-mono text-[10px] font-bold text-black border border-black animate-bounce">
                {totalItemsCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-zinc-900 bg-black/95 py-4 px-6 animate-fade-in">
          {/* Mobile search bar wrapped in Suspense */}
          <Suspense fallback={<div className="h-10 w-full bg-zinc-950 border border-zinc-800 rounded-md animate-pulse mb-4"></div>}>
            <SearchInput isMobile onCloseMenu={() => setMobileMenuOpen(false)} />
          </Suspense>

          <nav className="flex flex-col gap-4 font-mono text-base">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-zinc-400 hover:text-green-400 transition-colors py-2 border-b border-zinc-900/50"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
