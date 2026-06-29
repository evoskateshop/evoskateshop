"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Trash2, Plus, Minus, X } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetPanel,
  SheetClose,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

interface CartDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CartDrawer({ open, onOpenChange }: CartDrawerProps) {
  const cart = useCart();
  const items = cart.items;
  const subtotal = cart.subtotal();

  const handleUpdateQty = (variantId: string, newQty: number) => {
    cart.updateQuantity(variantId, newQty);
  };

  const handleRemoveItem = (variantId: string) => {
    cart.removeItem(variantId);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="bg-zinc-950 text-white border-zinc-900 w-full max-w-md">
        <SheetHeader className="border-b border-zinc-900 pb-4">
          <SheetTitle className="font-display tracking-tight text-lg flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-green-400" />
            Sua Espaçonave <span className="text-zinc-600 font-mono text-sm">({cart.totalItems()} itens)</span>
          </SheetTitle>
        </SheetHeader>

        <SheetPanel className="py-4">
          {items.length === 0 ? (
            <div className="flex h-[60vh] flex-col items-center justify-center gap-3 text-center">
              <ShoppingBag className="h-12 w-12 text-zinc-800" />
              <p className="font-mono text-sm text-zinc-500">A nave está vazia por enquanto.</p>
              <SheetClose render={<Button variant="outline" className="mt-2 border-zinc-800 hover:border-green-500/30 font-mono text-xs text-zinc-400 hover:text-green-400" />}>
                Adicionar Suprimentos
              </SheetClose>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {items.map((item) => {
                const itemPrice = item.price_promo ?? item.price;
                return (
                  <div
                    key={item.variant_id}
                    className="flex gap-4 border-b border-zinc-900/50 pb-4 last:border-0"
                  >
                    {/* Image */}
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded bg-zinc-900 border border-zinc-800">
                      {item.image_url ? (
                        <Image
                          src={item.image_url}
                          alt={item.product_name}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-zinc-950 text-zinc-800">
                          <ShoppingBag className="h-6 w-6" />
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex flex-col flex-1 min-w-0 gap-1">
                      <h4 className="font-mono text-xs text-zinc-400 truncate hover:text-green-400">
                        <Link href={`/produto/${item.product_slug}`} onClick={() => onOpenChange(false)}>
                          {item.product_name}
                        </Link>
                      </h4>
                      <p className="font-mono text-[10px] text-zinc-600">
                        Tam/Cor: {item.variant_label}
                      </p>

                      {/* Quantity Selectors */}
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => handleUpdateQty(item.variant_id, item.quantity - 1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-zinc-800 bg-zinc-950 text-zinc-500 hover:text-green-400"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono text-xs text-white w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQty(item.variant_id, item.quantity + 1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-zinc-800 bg-zinc-950 text-zinc-500 hover:text-green-400"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    {/* Price & Remove */}
                    <div className="flex flex-col items-end justify-between shrink-0">
                      <div className="text-right">
                        <span className="font-mono text-xs text-green-400">
                          R$ {(itemPrice * item.quantity).toFixed(2)}
                        </span>
                        {item.price_promo && (
                          <div className="font-mono text-[9px] text-zinc-600 line-through">
                            R$ {(item.price * item.quantity).toFixed(2)}
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => handleRemoveItem(item.variant_id)}
                        className="text-zinc-700 hover:text-red-500 p-1"
                        title="Remover da nave"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SheetPanel>

        {items.length > 0 && (
          <SheetFooter className="border-t border-zinc-900 bg-zinc-950/50 p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between font-mono text-sm">
              <span className="text-zinc-500">Subtotal da Carga</span>
              <span className="text-white font-bold text-base">R$ {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex flex-col gap-2">
              <Link href="/carrinho" onClick={() => onOpenChange(false)} className="w-full">
                <Button className="w-full bg-green-500 hover:bg-green-400 text-black font-mono font-bold tracking-tight py-6">
                  Iniciar Decolagem (Checkout)
                </Button>
              </Link>
              <SheetClose render={<Button variant="ghost" className="w-full font-mono text-xs text-zinc-600 hover:text-zinc-400" />}>
                Continuar Orbitando (Comprar)
              </SheetClose>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
