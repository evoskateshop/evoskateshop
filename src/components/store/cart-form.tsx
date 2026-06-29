"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/hooks/use-cart";
import { validateCoupon } from "@/actions/orders";
import { createStripeCheckoutSession } from "@/actions/checkout";
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CartFormProps {
  flatRateShipping: number;
}

export function CartForm({ flatRateShipping = 25.00 }: CartFormProps) {
  const cart = useCart();
  const items = cart.items;
  
  // Checkout Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [shippingMethod, setShippingMethod] = useState<"retirada" | "frete_fixo" | "combinar">("retirada");
  const [shippingAddress, setShippingAddress] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");
  
  // Coupon state
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);

  // Loading states
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const subtotal = cart.subtotal();

  // Validate coupon when cart items/subtotal changes
  useEffect(() => {
    if (cart.coupon_code) {
      handleCouponCheck(cart.coupon_code);
    }
  }, [subtotal]);

  const handleCouponCheck = async (code: string) => {
    setIsValidatingCoupon(true);
    setCouponError(null);
    setCouponSuccess(null);

    try {
      const res = await validateCoupon(code, subtotal);
      if (res.valid && res.discountAmount) {
        setDiscountAmount(res.discountAmount);
        cart.setCoupon(res.couponCode!);
        setCouponSuccess(`Cupom aplicado! Desconto de R$ ${res.discountAmount.toFixed(2)}`);
      } else {
        setDiscountAmount(0);
        cart.setCoupon(null);
        setCouponError(res.error || "Cupom inválido.");
      }
    } catch (err) {
      setCouponError("Erro ao validar cupom.");
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponInput.trim()) {
      handleCouponCheck(couponInput.trim());
    }
  };

  const handleRemoveCoupon = () => {
    cart.setCoupon(null);
    setCouponInput("");
    setCouponSuccess(null);
    setCouponError(null);
    setDiscountAmount(0);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!name || !email || !phone) {
      setCheckoutError("Por favor, preencha nome, e-mail e telefone de contato.");
      return;
    }

    if (shippingMethod === "frete_fixo" && !shippingAddress) {
      setCheckoutError("Por favor, informe o endereço completo para entrega.");
      return;
    }

    setIsSubmitting(true);
    setCheckoutError(null);

    try {
      const res = await createStripeCheckoutSession({
        items,
        name,
        email,
        phone,
        shipping_method: shippingMethod,
        shipping_address: shippingAddress,
        coupon_code: cart.coupon_code || undefined,
        customer_notes: customerNotes,
      });

      if (res.success && res.url) {
        // Redirect to Stripe checkout page
        window.location.href = res.url;
      } else {
        setCheckoutError(res.error || "Erro ao iniciar o checkout. Tente novamente.");
        setIsSubmitting(false);
      }
    } catch (err: any) {
      console.error(err);
      setCheckoutError("Erro de comunicação com o servidor de pagamento.");
      setIsSubmitting(false);
    }
  };

  const shippingCost = shippingMethod === "frete_fixo" ? flatRateShipping : 0;
  const total = Math.max(0, subtotal - discountAmount + shippingCost);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <ShoppingBag className="h-16 w-16 text-zinc-800" />
        <h2 className="font-display text-2xl font-black uppercase text-white">Nave desabastecida</h2>
        <p className="font-mono text-xs text-zinc-500 max-w-sm">Você ainda não adicionou nenhum produto ao seu carrinho virtual.</p>
        <Link
          href="/catalogo"
          className="mt-4 flex h-11 items-center justify-center rounded bg-green-500 hover:bg-green-400 text-black font-mono font-bold text-xs tracking-tight px-6"
        >
          Explorar Catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Column: Cart items list */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-6">
          <h2 className="font-display text-lg font-black uppercase tracking-tight text-white border-b border-zinc-900 pb-3">
            Manifesto de Carga
          </h2>

          <div className="flex flex-col gap-4">
            {items.map((item) => {
              const price = item.price_promo ?? item.price;
              return (
                <div key={item.variant_id} className="flex gap-4 border-b border-zinc-900/50 pb-4 last:border-0 last:pb-0">
                  <div className="relative h-20 w-20 shrink-0 rounded overflow-hidden bg-zinc-900 border border-zinc-800">
                    {item.image_url ? (
                      <Image src={item.image_url} alt={item.product_name} fill className="object-cover" sizes="80px" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-zinc-800"><ShoppingBag /></div>
                    )}
                  </div>

                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <h4 className="font-mono text-xs text-zinc-300 font-bold truncate">
                        <Link href={`/produto/${item.product_slug}`}>{item.product_name}</Link>
                      </h4>
                      <p className="font-mono text-[10px] text-zinc-500 mt-1">Variante: {item.variant_label}</p>
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => cart.updateQuantity(item.variant_id, item.quantity - 1)}
                        className="flex h-6 w-6 items-center justify-center rounded border border-zinc-800 bg-zinc-950 text-zinc-500 hover:text-white"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="font-mono text-xs text-white w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => cart.updateQuantity(item.variant_id, item.quantity + 1)}
                        className="flex h-6 w-6 items-center justify-center rounded border border-zinc-800 bg-zinc-950 text-zinc-500 hover:text-white"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between items-end shrink-0">
                    <div className="text-right font-mono text-xs text-green-400">
                      R$ {(price * item.quantity).toFixed(2)}
                    </div>
                    <button
                      onClick={() => cart.removeItem(item.variant_id)}
                      className="text-zinc-600 hover:text-red-500 transition-colors"
                      title="Remover"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Coupon Box */}
        <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6">
          <h3 className="font-display text-xs font-black uppercase text-zinc-400 mb-3 tracking-wider">Cupom de Desconto</h3>
          
          {cart.coupon_code && couponSuccess ? (
            <div className="flex items-center justify-between bg-green-500/5 border border-green-500/20 rounded p-3">
              <div className="font-mono text-xs text-green-400">
                🎟️ <span className="font-bold">{cart.coupon_code}</span> — {couponSuccess}
              </div>
              <button
                onClick={handleRemoveCoupon}
                className="font-mono text-[9px] text-zinc-500 hover:text-red-500 uppercase font-bold"
              >
                Remover
              </button>
            </div>
          ) : (
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <Input
                type="text"
                placeholder="CÓDIGO"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                className="bg-zinc-950 border-zinc-800 h-9 font-mono text-xs uppercase focus:border-green-500"
              />
              <Button
                type="submit"
                disabled={isValidatingCoupon}
                className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-green-500/30 text-zinc-400 hover:text-green-400 font-mono text-xs h-9 px-4 shrink-0"
              >
                Aplicar
              </Button>
            </form>
          )}
          {couponError && <p className="font-mono text-[10px] text-red-500 mt-2">{couponError}</p>}
        </div>
      </div>

      {/* Right Column: Checkout Details Form */}
      <form onSubmit={handleCheckout} className="lg:col-span-5 flex flex-col gap-4">
        
        {/* Customer info fields */}
        <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
          <h2 className="font-display text-lg font-black uppercase tracking-tight text-white border-b border-zinc-900 pb-3">
            Dados de Coleta
          </h2>

          <div className="flex flex-col gap-3 font-mono text-xs">
            <div className="flex flex-col gap-1.5">
              <label className="text-zinc-500">Nome Completo</label>
              <Input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-zinc-950 border-zinc-800 h-10 text-white focus:border-green-500"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-zinc-500">E-mail</label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-zinc-950 border-zinc-800 h-10 text-white focus:border-green-500"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-zinc-500">WhatsApp de Contato</label>
              <Input
                type="tel"
                required
                placeholder="(13) 99999-9999"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="bg-zinc-950 border-zinc-800 h-10 text-white focus:border-green-500"
              />
            </div>
          </div>
        </div>

        {/* Shipping Method fields */}
        <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
          <h2 className="font-display text-sm font-black uppercase tracking-tight text-white">
            Forma de Entrega
          </h2>

          <div className="grid grid-cols-3 gap-2 font-mono text-[9px] tracking-wide uppercase">
            <button
              type="button"
              onClick={() => {
                setShippingMethod("retirada");
                cart.setShipping("retirada");
              }}
              className={`flex flex-col items-center justify-center p-3 rounded border transition-all gap-1.5 ${
                shippingMethod === "retirada"
                  ? "border-green-500 bg-green-500/5 text-green-400"
                  : "border-zinc-900 bg-zinc-950 text-zinc-500 hover:border-zinc-800"
              }`}
            >
              🏢 Retirada Gonzaga
            </button>
            <button
              type="button"
              onClick={() => {
                setShippingMethod("frete_fixo");
                cart.setShipping("frete_fixo");
              }}
              className={`flex flex-col items-center justify-center p-3 rounded border transition-all gap-1.5 ${
                shippingMethod === "frete_fixo"
                  ? "border-green-500 bg-green-500/5 text-green-400"
                  : "border-zinc-900 bg-zinc-950 text-zinc-500 hover:border-zinc-800"
              }`}
            >
              🚚 Frete Fixo Santos
            </button>
            <button
              type="button"
              onClick={() => {
                setShippingMethod("combinar");
                cart.setShipping("combinar");
              }}
              className={`flex flex-col items-center justify-center p-3 rounded border transition-all gap-1.5 ${
                shippingMethod === "combinar"
                  ? "border-green-500 bg-green-500/5 text-green-400"
                  : "border-zinc-900 bg-zinc-950 text-zinc-500 hover:border-zinc-800"
              }`}
            >
              💬 Combinar Whats
            </button>
          </div>

          {shippingMethod === "frete_fixo" && (
            <div className="flex flex-col gap-1.5 font-mono text-xs">
              <label className="text-zinc-500">Endereço de Entrega Completo</label>
              <textarea
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Rua, número, complemento, bairro, cidade-UF, CEP"
                className="bg-zinc-950 border border-zinc-800 rounded p-2.5 text-white h-20 outline-none focus:border-green-500"
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5 font-mono text-xs">
            <label className="text-zinc-500">Observações adicionais (Opcional)</label>
            <Input
              type="text"
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              className="bg-zinc-950 border-zinc-800 h-10 text-white focus:border-green-500"
            />
          </div>
        </div>

        {/* Receipt & Total Box */}
        <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
          <h2 className="font-display text-sm font-black uppercase tracking-tight text-white border-b border-zinc-900 pb-2">
            Resumo do Pedido
          </h2>

          <div className="flex flex-col gap-2 font-mono text-xs">
            <div className="flex justify-between text-zinc-500">
              <span>Subtotal</span>
              <span>R$ {subtotal.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-green-400">
                <span>Desconto</span>
                <span>- R$ {discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-zinc-500">
              <span>Entrega</span>
              <span>{shippingCost > 0 ? `R$ ${shippingCost.toFixed(2)}` : "Grátis"}</span>
            </div>
            <div className="flex justify-between text-white font-bold text-sm border-t border-zinc-900 pt-3">
              <span>Total da Carga</span>
              <span className="text-green-400">R$ {total.toFixed(2)}</span>
            </div>
          </div>

          {checkoutError && (
            <p className="font-mono text-[10px] text-red-500 leading-normal bg-red-950/10 border border-red-950/30 p-3 rounded">
              {checkoutError}
            </p>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-green-500 hover:bg-green-400 text-black font-mono font-bold tracking-tight h-12 w-full flex items-center justify-center gap-2"
          >
            {isSubmitting ? "Calculando Coordenadas..." : "Conectar com Stripe (Pagar)"}
            <ArrowRight className="h-4 w-4" />
          </Button>

          <div className="flex items-center gap-2 justify-center text-[9px] font-mono text-zinc-600 mt-2">
            <ShieldCheck className="h-4 w-4" />
            <span>Processamento criptografado via Stripe Checkout</span>
          </div>
        </div>

      </form>
    </div>
  );
}
