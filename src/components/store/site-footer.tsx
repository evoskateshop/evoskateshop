import Link from "next/link";
import { Instagram, Facebook, ShieldCheck } from "lucide-react";

interface SiteFooterProps {
  storeAddress?: string;
  storeHours?: string;
  instagramUrl?: string;
  facebookUrl?: string;
}

export function SiteFooter({
  storeAddress = "Rua Euclides da Cunha, 122, Gonzaga, Santos-SP",
  storeHours = "Segunda a Sábado das 10h às 19h",
  instagramUrl = "https://instagram.com/evolutionskateshop",
  facebookUrl = "https://facebook.com/evolutionskateshop",
}: SiteFooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-zinc-900 bg-black text-zinc-500 font-mono text-xs">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Col */}
          <div className="flex flex-col gap-4">
            <span className="font-display text-lg font-black tracking-tighter text-white">
              EVOLUTION<span className="text-green-500 font-mono font-normal">.OS</span>
            </span>
            <p className="text-zinc-600 max-w-[240px]">
              Uma skateshop de rua e portal de cultura urbana atuando no planeta Terra desde 1999.
            </p>
            <div className="flex items-center gap-3">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-500 hover:text-green-400 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-500 hover:text-green-400 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Links Col */}
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-[10px]">Links Rápidos</h4>
            <ul className="flex flex-col gap-2.5">
              <li>
                <Link href="/catalogo" className="hover:text-green-400 transition-colors">Catálogo Completo</Link>
              </li>
              <li>
                <Link href="/marca" className="hover:text-green-400 transition-colors">Evolution Originals</Link>
              </li>
              <li>
                <Link href="/catalogo?status=acervo" className="hover:text-green-400 transition-colors">Itens de Acervo</Link>
              </li>
              <li>
                <Link href="/historia" className="hover:text-green-400 transition-colors">Nossa Linha do Tempo</Link>
              </li>
            </ul>
          </div>

          {/* Legal Col */}
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-[10px]">Políticas</h4>
            <ul className="flex flex-col gap-2.5">
              <li>
                <Link href="/legal/politica-de-privacidade" className="hover:text-green-400 transition-colors">Privacidade</Link>
              </li>
              <li>
                <Link href="/legal/termos-de-uso" className="hover:text-green-400 transition-colors">Termos de Uso</Link>
              </li>
              <li>
                <Link href="/legal/trocas-e-devolucoes" className="hover:text-green-400 transition-colors">Trocas & Devoluções</Link>
              </li>
              <li>
                <Link href="/legal/entrega-e-retirada" className="hover:text-green-400 transition-colors">Regras de Envio</Link>
              </li>
            </ul>
          </div>

          {/* Base Física Col */}
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-[10px]">Base Física</h4>
            <ul className="flex flex-col gap-2.5 text-zinc-600">
              <li className="text-zinc-400">
                {storeAddress}
              </li>
              <li>
                {storeHours}
              </li>
              <li className="flex items-center gap-1.5 text-green-500/80">
                <ShieldCheck className="h-4 w-4" />
                <span>Desde 1999 na Baixada</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="mt-12 border-t border-zinc-900/50 pt-6 text-center text-[10px] text-zinc-700 flex flex-col sm:flex-row justify-between items-center gap-4">
          <span>
            © {currentYear} Evolution Skateshop. Todos os direitos reservados.
          </span>
          <span className="text-zinc-800">
            Santos, Terra · Lat -23.96 · Lon -46.33
          </span>
        </div>
      </div>
    </footer>
  );
}
