"use client";

import { useState } from "react";
import { adjustStock } from "@/actions/inventory";
import { Product, ProductVariant, InventoryMovementType } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface StockAdjustmentFormProps {
  products: Product[];
}

export function StockAdjustmentForm({ products }: StockAdjustmentFormProps) {
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [type, setType] = useState<InventoryMovementType>("entrada");
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const selectedProduct = products.find((p) => p.id === selectedProductId);
  const variants = selectedProduct?.variants || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVariantId) return;

    setIsSubmitting(true);
    setMsg(null);

    try {
      await adjustStock(selectedVariantId, quantity, type, reason, notes);
      setMsg({ type: "success", text: "Lote processado! Movimentação de estoque lançada." });
      
      // Reset form fields
      setQuantity(1);
      setReason("");
      setNotes("");
    } catch (err: any) {
      console.error(err);
      setMsg({ type: "error", text: err.message || "Falha de processamento." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const movementOptions = [
    { value: "entrada", label: "Entrada (Compra/Reabastecimento)" },
    { value: "ajuste", label: "Ajuste Corretivo (Balanço/Inventário)" },
    { value: "devolucao", label: "Devolução de Cliente" },
    { value: "perda", label: "Perda / Avaria / Furto" },
  ];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 font-mono text-xs max-w-md w-full bg-zinc-950/40 p-6 rounded-lg border border-zinc-900">
      <h3 className="font-display text-xs font-black uppercase text-white border-b border-zinc-900 pb-2">
        Ajustar Carga de Estoque
      </h3>

      {/* Select Product */}
      <div className="flex flex-col gap-1.5">
        <label className="text-zinc-500">Selecionar Produto</label>
        <select
          value={selectedProductId}
          onChange={(e) => {
            setSelectedProductId(e.target.value);
            setSelectedVariantId("");
          }}
          required
          className="h-9 w-full rounded border border-zinc-800 bg-zinc-950 px-3 text-white outline-none focus:border-green-500"
        >
          <option value="">Selecione o item...</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Select Variant */}
      {selectedProductId && (
        <div className="flex flex-col gap-1.5">
          <label className="text-zinc-500">Selecionar Tamanho/Cor (Variante)</label>
          <select
            value={selectedVariantId}
            onChange={(e) => setSelectedVariantId(e.target.value)}
            required
            className="h-9 w-full rounded border border-zinc-800 bg-zinc-950 px-3 text-white outline-none focus:border-green-500"
          >
            <option value="">Selecione a variante...</option>
            {variants.map((v) => (
              <option key={v.id} value={v.id}>
                Tam: {v.size || "-"} | Cor: {v.color || "-"} (Estoque atual: {v.stock_total})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Select Movement Type */}
      <div className="flex flex-col gap-1.5">
        <label className="text-zinc-500">Tipo de Movimento</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as InventoryMovementType)}
          required
          className="h-9 w-full rounded border border-zinc-800 bg-zinc-950 px-3 text-white outline-none focus:border-green-500"
        >
          {movementOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Quantity */}
      <div className="flex flex-col gap-1.5">
        <label className="text-zinc-500">Quantidade</label>
        <Input
          type="number"
          required
          min={1}
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="bg-zinc-950 border-zinc-800 h-9 text-white focus:border-green-500"
        />
      </div>

      {/* Reason */}
      <div className="flex flex-col gap-1.5">
        <label className="text-zinc-500">Motivo (Resumo)</label>
        <Input
          type="text"
          placeholder="Ex: Nota fiscal 1234, inventário mensal"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="bg-zinc-950 border-zinc-800 h-9 text-white focus:border-green-500"
        />
      </div>

      {/* Notes */}
      <div className="flex flex-col gap-1.5">
        <label className="text-zinc-500">Observações Extras</label>
        <Input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="bg-zinc-950 border-zinc-800 h-9 text-white focus:border-green-500"
        />
      </div>

      {msg && (
        <p className={`text-[10px] leading-normal p-2.5 rounded ${
          msg.type === "success" ? "text-green-400 bg-green-950/10 border border-green-950/20" : "text-red-400 bg-red-950/10 border border-red-950/20"
        }`}>
          {msg.text}
        </p>
      )}

      <Button
        type="submit"
        disabled={isSubmitting || !selectedVariantId}
        className="bg-green-500 hover:bg-green-400 text-black font-mono font-bold tracking-tight h-9 w-full mt-2"
      >
        {isSubmitting ? "Lançando Lote..." : "Confirmar Movimentação"}
      </Button>
    </form>
  );
}
