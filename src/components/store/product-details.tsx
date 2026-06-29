"use client";

import { useState } from "react";
import Image from "next/image";
import { Product, ProductVariant } from "@/types";
import { useCart } from "@/hooks/use-cart";
import { MessageSquare, ShoppingCart, Check, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProductDetailsProps {
  product: Product;
}

export function ProductDetails({ product }: ProductDetailsProps) {
  const cart = useCart();

  // Images setup
  const imageUrls = product.images?.map((img) => img.image_url) || [];
  if (imageUrls.length === 0) imageUrls.push(""); // Fallback

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Group variants by sizes and colors
  const variants = product.variants || [];
  const sizes = Array.from(new Set(variants.map((v) => v.size).filter(Boolean)));
  const colors = Array.from(new Set(variants.map((v) => v.color).filter(Boolean)));

  const [selectedSize, setSelectedSize] = useState<string | null>(
    sizes.length > 0 ? (sizes[0] as string) : null
  );
  const [selectedColor, setSelectedColor] = useState<string | null>(
    colors.length > 0 ? (colors[0] as string) : null
  );
  const [quantity, setQuantity] = useState(1);

  // Find matching variant based on selections
  const selectedVariant = variants.find((v) => {
    const sizeMatch = selectedSize ? v.size === selectedSize : true;
    const colorMatch = selectedColor ? v.color === selectedColor : true;
    return sizeMatch && colorMatch;
  });

  const availableStock = selectedVariant ? selectedVariant.stock_total : 0;
  const isEsgotado = product.status === "esgotado" || availableStock <= 0;
  const isVitrineOnly = product.status === "vitrine";
  const isAcervo = product.status === "acervo";

  const handleAddToCart = () => {
    if (!selectedVariant) {
      alert("Por favor, selecione uma variação.");
      return;
    }

    const itemLabel = [selectedSize, selectedColor].filter(Boolean).join(" / ") || "Único";

    cart.addItem({
      variant_id: selectedVariant.id,
      product_id: product.id,
      product_name: product.name,
      product_slug: product.slug,
      variant_label: itemLabel,
      image_url: imageUrls[0],
      price: product.price,
      price_promo: product.price_promo,
      quantity,
      stock_available: availableStock,
    });

    // Simple toast feedback
    alert("Produto adicionado à nave! 🛸");
  };

  const hasDiscount = !!product.price_promo;
  const currentPrice = product.price_promo ?? product.price;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
      {/* Left Column: Image Gallery */}
      <div className="flex flex-col gap-4">
        {/* Main Image */}
        <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-zinc-950 border border-zinc-900">
          {imageUrls[activeImageIndex] ? (
            <Image
              src={imageUrls[activeImageIndex]}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-zinc-800 font-mono text-xs">
              SEM IMAGEM
            </div>
          )}
        </div>

        {/* Thumbnail Selector */}
        {imageUrls.length > 1 && (
          <div className="flex items-center gap-3 overflow-x-auto py-1">
            {imageUrls.map((url, idx) => (
              <button
                key={url}
                onClick={() => setActiveImageIndex(idx)}
                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded bg-zinc-950 border transition-all ${
                  activeImageIndex === idx ? "border-green-500" : "border-zinc-900 hover:border-zinc-800"
                }`}
              >
                <Image src={url} alt={`Thumbnail ${idx}`} fill className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right Column: Details Info */}
      <div className="flex flex-col gap-6">
        {/* Header Details */}
        <div className="flex flex-col gap-2">
          {product.brand && (
            <span className="font-mono text-xs text-zinc-500 uppercase tracking-widest">
              {product.brand.name}
            </span>
          )}
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-tight text-white leading-tight">
            {product.name}
          </h1>
          
          <div className="flex items-center gap-4 mt-2">
            {/* Status badge */}
            <span className="inline-block px-2.5 py-0.5 font-mono text-[9px] font-bold rounded bg-zinc-900 border border-zinc-800 text-zinc-400">
              {product.status.toUpperCase()}
            </span>
            
            {/* Stock indicator */}
            {!isEsgotado && !isVitrineOnly && !isAcervo && (
              <span className="font-mono text-[10px] text-zinc-500">
                DISPONÍVEL: <span className="text-green-400 font-bold">{availableStock}</span> UNIDADES
              </span>
            )}
          </div>
        </div>

        {/* Price Box */}
        <div className="border-y border-zinc-900 py-4 flex items-baseline gap-4">
          {isAcervo ? (
            <span className="font-mono text-sm text-zinc-500">INDISPONÍVEL EM ACERVO</span>
          ) : (
            <>
              <span className="font-display text-2xl font-bold text-green-400">
                R$ {currentPrice.toFixed(2)}
              </span>
              {hasDiscount && (
                <span className="font-mono text-sm text-zinc-600 line-through">
                  R$ {product.price.toFixed(2)}
                </span>
              )}
            </>
          )}
        </div>

        {/* Variations (Sizes / Colors) */}
        {!isAcervo && (
          <div className="flex flex-col gap-4">
            {/* Size Selector */}
            {sizes.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider">Tamanho / Medida</span>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size as string}
                        onClick={() => setSelectedSize(size as string)}
                        className={`h-9 min-w-9 px-3 rounded font-mono text-xs border transition-all ${
                          isSelected
                            ? "bg-green-500 border-green-500 text-black font-bold"
                            : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Color Selector */}
            {colors.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-wider">Cor</span>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => {
                    const isSelected = selectedColor === color;
                    return (
                      <button
                        key={color as string}
                        onClick={() => setSelectedColor(color as string)}
                        className={`h-9 px-4 rounded font-mono text-xs border transition-all ${
                          isSelected
                            ? "bg-green-500 border-green-500 text-black font-bold"
                            : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quantity and Actions Block */}
        {!isAcervo && (
          <div className="flex flex-col gap-4 pt-4">
            {isVitrineOnly ? (
              <a
                href={`https://wa.me/5513996721133?text=Olá!%20Estou%20vendo%20o%20produto%20${encodeURIComponent(
                  product.name
                )}%20(${[selectedSize, selectedColor].filter(Boolean).join("/")})%20no%20site%20e%20gostaria%20de%20combinar%20a%20compra.`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full h-12 items-center justify-center gap-2 rounded bg-zinc-900 font-mono text-xs font-bold text-zinc-300 hover:text-green-400 border border-zinc-800 hover:border-green-500/30 transition-all"
              >
                <MessageSquare className="h-4 w-4" />
                Negociar via WhatsApp
              </a>
            ) : isEsgotado ? (
              <button
                disabled
                className="w-full h-12 rounded bg-zinc-950 font-mono text-xs font-bold text-zinc-700 border border-zinc-900 cursor-not-allowed text-center"
              >
                Estoque Terrestre Esgotado
              </button>
            ) : (
              <div className="flex items-center gap-4">
                {/* Qty selectors */}
                <div className="flex items-center rounded border border-zinc-800 bg-zinc-950 h-12">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 text-zinc-500 hover:text-white"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-mono text-xs">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(availableStock, quantity + 1))}
                    className="px-3 text-zinc-500 hover:text-white"
                  >
                    +
                  </button>
                </div>

                <Button
                  onClick={handleAddToCart}
                  className="flex-1 bg-green-500 hover:bg-green-400 text-black font-mono font-bold tracking-tight h-12 flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Adicionar à Nave
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Physical shop badge */}
        <div className="flex items-center gap-3 p-4 rounded border border-zinc-950 bg-zinc-950/40 mt-4">
          <Shield className="h-5 w-5 text-green-400/80 shrink-0" />
          <p className="font-mono text-[10px] text-zinc-500 leading-normal">
            Base física em Santos-SP desde 1999. Todos os nossos produtos em estoque são originais de fornecedores oficiais.
          </p>
        </div>

        {/* Product Descriptions */}
        <div className="flex flex-col gap-4 mt-6">
          {product.description_short && (
            <p className="font-mono text-xs text-zinc-400 leading-relaxed border-l-2 border-zinc-800 pl-3">
              {product.description_short}
            </p>
          )}

          {product.description_long && (
            <div className="flex flex-col gap-2 pt-4 border-t border-zinc-900/50">
              <h3 className="font-display text-xs font-black uppercase text-zinc-400 tracking-wider">Descrição Detalhada</h3>
              <p className="font-mono text-xs text-zinc-500 leading-relaxed whitespace-pre-line">
                {product.description_long}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
