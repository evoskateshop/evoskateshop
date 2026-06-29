"use client";

import { useState } from "react";
import { updateOrderStatus, recordManualSale } from "@/actions/orders";
import { Order, Product, PaymentStatus, DeliveryStatus, ManualPaymentMethod } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Receipt, CheckCircle, Plus, Trash2, ShoppingCart, User } from "lucide-react";

interface OrdersPanelProps {
  orders: Order[];
  products: Product[];
}

export function OrdersPanel({ orders, products }: OrdersPanelProps) {
  const [activeTab, setActiveTab] = useState<"online" | "manual">("online");
  
  // ---- PDV Manual Sale Form State ----
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [itemQty, setItemQty] = useState(1);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<ManualPaymentMethod>("pix");
  const [notes, setNotes] = useState("");
  
  const [saleItems, setSaleItems] = useState<{
    variant_id: string;
    product_name: string;
    variant_label: string;
    quantity: number;
    unit_price: number;
  }[]>([]);

  const [isSubmittingSale, setIsSubmittingSale] = useState(false);
  const [saleMsg, setSaleMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const selectedProduct = products.find((p) => p.id === selectedProductId);
  const variants = selectedProduct?.variants || [];
  const selectedVariant = variants.find((v) => v.id === selectedVariantId);

  const handleAddSaleItem = () => {
    if (!selectedProductId || !selectedVariantId || !selectedProduct || !selectedVariant) return;

    // Check if variant already added
    const existingIndex = saleItems.findIndex((item) => item.variant_id === selectedVariantId);
    
    const variantLabel = [selectedVariant.size, selectedVariant.color].filter(Boolean).join(" / ") || "Único";
    const itemPrice = selectedProduct.price_promo ?? selectedProduct.price;

    if (existingIndex >= 0) {
      const updated = [...saleItems];
      updated[existingIndex].quantity += itemQty;
      setSaleItems(updated);
    } else {
      setSaleItems([
        ...saleItems,
        {
          variant_id: selectedVariantId,
          product_name: selectedProduct.name,
          variant_label: variantLabel,
          quantity: itemQty,
          unit_price: itemPrice,
        },
      ]);
    }

    // Reset item selects
    setSelectedProductId("");
    setSelectedVariantId("");
    setItemQty(1);
  };

  const handleRemoveSaleItem = (idx: number) => {
    setSaleItems(saleItems.filter((_, i) => i !== idx));
  };

  const handleFinishSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saleItems.length === 0) return;

    setIsSubmittingSale(true);
    setSaleMsg(null);

    try {
      await recordManualSale({
        customer_name: customerName,
        customer_phone: customerPhone,
        discount,
        payment_method: paymentMethod,
        notes,
        items: saleItems,
      });

      setSaleMsg({ type: "success", text: "Venda registrada com sucesso! Estoque baixado." });
      setSaleItems([]);
      setCustomerName("");
      setCustomerPhone("");
      setDiscount(0);
      setNotes("");
    } catch (err: any) {
      console.error(err);
      setSaleMsg({ type: "error", text: err.message || "Erro ao registrar venda manual." });
    } finally {
      setIsSubmittingSale(false);
    }
  };

  // ---- Update Status Functions ----
  const handleUpdatePayment = async (orderId: string, status: PaymentStatus) => {
    try {
      await updateOrderStatus(orderId, { status_payment: status });
      alert("Status de pagamento atualizado.");
    } catch (err) {
      alert("Erro ao atualizar pagamento.");
    }
  };

  const handleUpdateDelivery = async (orderId: string, status: DeliveryStatus) => {
    try {
      await updateOrderStatus(orderId, { status_delivery: status });
      alert("Status de entrega atualizado.");
    } catch (err) {
      alert("Erro ao atualizar entrega.");
    }
  };

  const saleSubtotal = saleItems.reduce((acc, item) => acc + item.quantity * item.unit_price, 0);
  const saleTotal = Math.max(0, saleSubtotal - discount);

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Tabs selectors */}
      <div className="flex border-b border-zinc-900 font-mono text-xs uppercase tracking-wider">
        <button
          onClick={() => setActiveTab("online")}
          className={`px-6 py-3 border-b-2 font-bold transition-all ${
            activeTab === "online"
              ? "border-green-500 text-green-400"
              : "border-transparent text-zinc-500 hover:text-zinc-300"
          }`}
        >
          💻 Pedidos E-Commerce
        </button>
        <button
          onClick={() => setActiveTab("manual")}
          className={`px-6 py-3 border-b-2 font-bold transition-all ${
            activeTab === "manual"
              ? "border-green-500 text-green-400"
              : "border-transparent text-zinc-500 hover:text-zinc-300"
          }`}
        >
          🛒 Frente de Caixa (PDV / Whats)
        </button>
      </div>

      {/* Tab contents */}
      {activeTab === "online" ? (
        <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
          <h3 className="font-display text-xs font-black uppercase text-white border-b border-zinc-900 pb-3 flex items-center gap-2">
            <Receipt className="h-4 w-4 text-green-400" /> Registro de Pedidos Online
          </h3>

          {orders && orders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-[10px]">
                <thead>
                  <tr className="border-b border-zinc-900 text-zinc-500 uppercase tracking-wider text-[8px]">
                    <th className="pb-3">Data</th>
                    <th className="pb-3">Cliente</th>
                    <th className="pb-3">Itens</th>
                    <th className="pb-3">Envio</th>
                    <th className="pb-3">Total</th>
                    <th className="pb-3">Pagamento</th>
                    <th className="pb-3">Entrega</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900/50">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-zinc-950/50">
                      <td className="py-3 text-zinc-500">
                        {new Date(order.created_at).toLocaleDateString("pt-BR")}
                      </td>
                      <td className="py-3">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-white font-bold">{order.customer?.name || "Terrestre"}</span>
                          <span className="text-zinc-600 text-[9px]">{order.customer?.phone || "-"}</span>
                        </div>
                      </td>
                      <td className="py-3 text-zinc-400 max-w-[180px] truncate">
                        {order.items?.map((item) => `${item.product_name} (${item.quantity}x)`).join(", ")}
                      </td>
                      <td className="py-3 text-zinc-500 capitalize">{order.shipping_method}</td>
                      <td className="py-3 font-bold text-green-400">R$ {Number(order.total_amount).toFixed(2)}</td>
                      <td className="py-3">
                        <select
                          value={order.status_payment}
                          onChange={(e) => handleUpdatePayment(order.id, e.target.value as PaymentStatus)}
                          className="bg-zinc-950 border border-zinc-800 rounded px-1.5 py-0.5 text-[9px] outline-none text-zinc-400 focus:border-green-500"
                        >
                          <option value="aguardando">Aguardando</option>
                          <option value="pago">Pago</option>
                          <option value="falhou">Falhou</option>
                          <option value="reembolsado">Reembolsado</option>
                          <option value="cancelado">Cancelado</option>
                        </select>
                      </td>
                      <td className="py-3">
                        <select
                          value={order.status_delivery}
                          onChange={(e) => handleUpdateDelivery(order.id, e.target.value as DeliveryStatus)}
                          className="bg-zinc-950 border border-zinc-800 rounded px-1.5 py-0.5 text-[9px] outline-none text-zinc-400 focus:border-green-500"
                        >
                          <option value="novo">Novo</option>
                          <option value="em_separacao">Em Separação</option>
                          <option value="pronto_retirada">Pronto para Retirada</option>
                          <option value="enviado">Enviado</option>
                          <option value="entregue">Entregue</option>
                          <option value="cancelado">Cancelado</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-zinc-600 text-[10px] text-center py-10">Nenhum pedido online no sistema.</p>
          )}
        </div>
      ) : (
        /* PDV Form Tab */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Item addition form */}
          <div className="lg:col-span-8 rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-6">
            <h3 className="font-display text-xs font-black uppercase text-white border-b border-zinc-900 pb-2">
              Lançador de Itens (PDV)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end font-mono">
              {/* Product Select */}
              <div className="sm:col-span-5 flex flex-col gap-1.5">
                <label className="text-zinc-500 text-[9px]">Produto</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => {
                    setSelectedProductId(e.target.value);
                    setSelectedVariantId("");
                  }}
                  className="h-9 w-full rounded border border-zinc-800 bg-zinc-950 px-3 text-white outline-none"
                >
                  <option value="">Selecione o produto...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              {/* Variant Select */}
              <div className="sm:col-span-4 flex flex-col gap-1.5">
                <label className="text-zinc-500 text-[9px]">Variante</label>
                <select
                  value={selectedVariantId}
                  disabled={!selectedProductId}
                  onChange={(e) => setSelectedVariantId(e.target.value)}
                  className="h-9 w-full rounded border border-zinc-800 bg-zinc-950 px-3 text-white outline-none disabled:opacity-50"
                >
                  <option value="">Tamanho/Cor...</option>
                  {variants.map((v) => (
                    <option key={v.id} value={v.id}>
                      Tam: {v.size || "-"} | Cor: {v.color || "-"} ({v.stock_total} disp)
                    </option>
                  ))}
                </select>
              </div>

              {/* Qty */}
              <div className="sm:col-span-2 flex flex-col gap-1.5">
                <label className="text-zinc-500 text-[9px]">Quantidade</label>
                <Input
                  type="number"
                  min={1}
                  value={itemQty}
                  onChange={(e) => setItemQty(Number(e.target.value))}
                  className="bg-zinc-950 border-zinc-800 h-9"
                />
              </div>

              {/* Add button */}
              <div className="sm:col-span-1">
                <Button
                  type="button"
                  onClick={handleAddSaleItem}
                  disabled={!selectedVariantId}
                  className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-green-400 h-9 w-full flex items-center justify-center p-0"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Added items list */}
            <div className="border-t border-zinc-900 pt-4 flex flex-col gap-3">
              <h4 className="font-display text-[10px] uppercase text-zinc-500 tracking-wider">Cesta de Vendas</h4>
              {saleItems.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {saleItems.map((item, idx) => (
                    <div key={item.variant_id} className="flex items-center justify-between p-3 rounded border border-zinc-900 bg-zinc-950/60 font-mono text-[10px]">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-white font-bold">{item.product_name}</span>
                        <span className="text-zinc-600 text-[9px]">Variação: {item.variant_label}</span>
                      </div>
                      <div className="flex items-center gap-6">
                        <span className="text-zinc-500">{item.quantity}x de R$ {item.unit_price.toFixed(2)}</span>
                        <span className="font-bold text-green-400">R$ {(item.quantity * item.unit_price).toFixed(2)}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSaleItem(idx)}
                          className="text-zinc-700 hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-zinc-700 text-[10px] py-4 text-center">Nenhum suprimento na cesta de vendas.</p>
              )}
            </div>
          </div>

          {/* Customer info and PDV checkout details */}
          <form onSubmit={handleFinishSale} className="lg:col-span-4 flex flex-col gap-4">
            
            {/* Customer block */}
            <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
              <h3 className="font-display text-xs font-black uppercase text-white flex items-center gap-2 border-b border-zinc-900 pb-2">
                <User className="h-4 w-4 text-green-400" /> Identificação (Opcional)
              </h3>
              <div className="flex flex-col gap-3 font-mono">
                <div className="flex flex-col gap-1">
                  <label className="text-zinc-500 text-[9px]">Nome do Terrestre</label>
                  <Input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="bg-zinc-950 border-zinc-800 h-9"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-zinc-500 text-[9px]">WhatsApp de Contato</label>
                  <Input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="bg-zinc-950 border-zinc-800 h-9"
                  />
                </div>
              </div>
            </div>

            {/* Total / Finish block */}
            <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
              <h3 className="font-display text-xs font-black uppercase text-white border-b border-zinc-900 pb-2">
                Fechamento do Caixa
              </h3>
              
              <div className="flex flex-col gap-3 font-mono">
                {/* Method */}
                <div className="flex flex-col gap-1">
                  <label className="text-zinc-500 text-[9px]">Método de Recebimento</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as ManualPaymentMethod)}
                    className="h-9 w-full rounded border border-zinc-800 bg-zinc-950 px-3 text-white outline-none"
                  >
                    <option value="pix">PIX Direto</option>
                    <option value="dinheiro">Dinheiro Físico</option>
                    <option value="cartao">Cartão de Crédito/Débito</option>
                    <option value="transferencia">Transferência Bancária</option>
                    <option value="outro">Outro Canal</option>
                  </select>
                </div>

                {/* Discount */}
                <div className="flex flex-col gap-1">
                  <label className="text-zinc-500 text-[9px]">Desconto Cortesia (R$)</label>
                  <Input
                    type="number"
                    min={0}
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                    className="bg-zinc-950 border-zinc-800 h-9"
                  />
                </div>

                {/* Notes */}
                <div className="flex flex-col gap-1">
                  <label className="text-zinc-500 text-[9px]">Observações Extras</label>
                  <Input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="bg-zinc-950 border-zinc-800 h-9"
                  />
                </div>

                {/* Pricing Summary */}
                <div className="flex flex-col gap-1.5 border-t border-zinc-900 pt-3 text-[10px] text-zinc-500">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>R$ {saleSubtotal.toFixed(2)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-400">
                      <span>Desconto</span>
                      <span>- R$ {discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-zinc-900 pt-2 font-bold text-white text-xs">
                    <span>Total da Venda</span>
                    <span className="text-green-400">R$ {saleTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {saleMsg && (
                <p className={`text-[9px] leading-normal p-2.5 rounded ${
                  saleMsg.type === "success" ? "text-green-400 bg-green-950/10 border border-green-950/20" : "text-red-400 bg-red-950/10 border border-red-950/20"
                }`}>
                  {saleMsg.text}
                </p>
              )}

              <Button
                type="submit"
                disabled={isSubmittingSale || saleItems.length === 0}
                className="bg-green-500 hover:bg-green-400 text-black font-mono font-bold tracking-tight h-10 w-full mt-2 flex items-center justify-center gap-1.5"
              >
                <ShoppingCart className="h-4 w-4" /> Registrar Venda Balcão
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
