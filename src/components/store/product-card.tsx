import Image from "next/image";
import Link from "next/link";
import { Product, ProductStatus } from "@/types";
import { MessageSquare, ShoppingCart } from "lucide-react";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  // Get cover image
  const coverImage =
    product.images?.find((img) => img.is_cover)?.image_url ||
    product.images?.[0]?.image_url ||
    "";

  const hasDiscount = !!product.price_promo;
  const currentPrice = product.price_promo ?? product.price;

  // Badge mapping
  const getBadgeStyle = (status: ProductStatus) => {
    switch (status) {
      case "ultimas_unidades":
        return "bg-amber-500 text-black";
      case "vitrine":
        return "bg-zinc-800 text-zinc-300 border border-zinc-700";
      case "acervo":
        return "bg-zinc-900 text-zinc-500 border border-zinc-800";
      case "originals":
        return "bg-green-500 text-black";
      case "esgotado":
        return "bg-red-950 text-red-300 border border-red-900";
      default:
        return "bg-green-500/20 text-green-400 border border-green-500/30";
    }
  };

  const getBadgeText = (status: ProductStatus) => {
    switch (status) {
      case "ultimas_unidades":
        return "ÚLTIMAS UNIDADES";
      case "vitrine":
        return "SOMENTE VITRINE";
      case "acervo":
        return "ACERVO HISTÓRICO";
      case "originals":
        return "EVO ORIGINALS";
      case "esgotado":
        return "ESGOTADO";
      default:
        return null;
    }
  };

  const badgeText = getBadgeText(product.status);

  return (
    <div className="product-card group relative flex flex-col overflow-hidden rounded-lg border border-zinc-900 bg-zinc-950/40 backdrop-blur-sm">
      {/* Badge overlay */}
      {badgeText && (
        <div className="absolute left-3 top-3 z-10">
          <span className={`inline-block px-2 py-1 text-[8px] font-mono font-bold tracking-wider rounded ${getBadgeStyle(product.status)}`}>
            {badgeText}
          </span>
        </div>
      )}

      {/* Product Image */}
      <Link href={`/produto/${product.slug}`} className="relative aspect-square w-full overflow-hidden bg-zinc-900">
        {coverImage ? (
          <Image
            src={coverImage}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-zinc-700 font-mono text-[10px]">
            SEM IMAGEM
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="flex flex-col flex-1 p-4 gap-2">
        {/* Brand */}
        {product.brand && (
          <span className="font-mono text-[9px] text-zinc-600 uppercase tracking-widest">
            {product.brand.name}
          </span>
        )}

        {/* Title */}
        <h3 className="font-mono text-xs font-semibold text-zinc-300 line-clamp-1 group-hover:text-green-400 transition-colors">
          <Link href={`/produto/${product.slug}`}>{product.name}</Link>
        </h3>

        {/* Price Row */}
        <div className="flex items-baseline gap-2 mt-auto">
          {product.status === "acervo" ? (
            <span className="font-mono text-[10px] text-zinc-600">NÃO DISPONÍVEL</span>
          ) : (
            <>
              <span className="font-mono text-sm font-bold text-green-400">
                R$ {currentPrice.toFixed(2)}
              </span>
              {hasDiscount && (
                <span className="font-mono text-[10px] text-zinc-600 line-through">
                  R$ {product.price.toFixed(2)}
                </span>
              )}
            </>
          )}
        </div>

        {/* Action Button */}
        <div className="mt-2 pt-2 border-t border-zinc-900/50">
          {product.status === "vitrine" ? (
            <a
              href={`https://wa.me/5513996721133?text=Olá!%20Tenho%20interesse%20no%20produto%20${encodeURIComponent(product.name)}%20que%20vi%20na%20vitrine.`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full h-8 items-center justify-center gap-1.5 rounded bg-zinc-900 font-mono text-[10px] text-zinc-400 hover:text-green-400 border border-zinc-800 hover:border-green-500/30 transition-colors"
            >
              <MessageSquare className="h-3 w-3" />
              Chamar no Whats
            </a>
          ) : product.status === "esgotado" || product.status === "acervo" ? (
            <button
              disabled
              className="flex w-full h-8 items-center justify-center rounded bg-zinc-950 font-mono text-[10px] text-zinc-700 border border-zinc-900 cursor-not-allowed"
            >
              Indisponível
            </button>
          ) : (
            <Link
              href={`/produto/${product.slug}`}
              className="flex w-full h-8 items-center justify-center gap-1.5 rounded bg-green-500/10 font-mono text-[10px] text-green-400 hover:bg-green-500 hover:text-black border border-green-500/20 hover:border-transparent transition-all"
            >
              <ShoppingCart className="h-3 w-3" />
              Ver Detalhes
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
