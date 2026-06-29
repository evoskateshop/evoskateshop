"use client";

import { useState } from "react";
import { updateSiteSettings } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select"; // Base UI select or simple select
import { Sparkles, Save, ShieldAlert } from "lucide-react";

interface SettingsFormProps {
  initialSettings: Record<string, string>;
}

export function SettingsForm({ initialSettings }: SettingsFormProps) {
  const [siteMode, setSiteMode] = useState(initialSettings.site_mode || "loja_ativa");
  const [storePhone, setStorePhone] = useState(initialSettings.store_phone || "");
  const [storeAddress, setStoreAddress] = useState(initialSettings.store_address || "");
  const [storeHours, setStoreHours] = useState(initialSettings.store_hours || "");
  const [shippingFlatRate, setShippingFlatRate] = useState(initialSettings.shipping_flat_rate || "25.00");
  const [shippingFreeAbove, setShippingFreeAbove] = useState(initialSettings.shipping_free_above || "299.00");
  const [homeHeadline, setHomeHeadline] = useState(initialSettings.home_headline || "");
  const [homeSubheadline, setHomeSubheadline] = useState(initialSettings.home_subheadline || "");
  const [topBarText, setTopBarText] = useState(initialSettings.top_bar_text || "");
  const [seoTitle, setSeoTitle] = useState(initialSettings.seo_title || "");
  const [seoDescription, setSeoDescription] = useState(initialSettings.seo_description || "");
  
  const [isSaving, setIsSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMsg(null);

    try {
      await updateSiteSettings({
        site_mode: siteMode,
        store_phone: storePhone,
        store_address: storeAddress,
        store_hours: storeHours,
        shipping_flat_rate: shippingFlatRate,
        shipping_free_above: shippingFreeAbove,
        home_headline: homeHeadline,
        home_subheadline: homeSubheadline,
        top_bar_text: topBarText,
        seo_title: seoTitle,
        seo_description: seoDescription,
      });

      setStatusMsg({ type: "success", text: "Transmissão salva! Configurações atualizadas com sucesso." });
    } catch (err) {
      console.error(err);
      setStatusMsg({ type: "error", text: "Falha de processamento ao gravar dados." });
    } finally {
      setIsSaving(false);
    }
  };

  const modeOptions = [
    { value: "loja_ativa", label: "🛸 Modo 1 — Loja Ativa (Vendas Liberadas)" },
    { value: "vitrine", label: "👀 Modo 2 — Vitrine (Carrinho OFF / Redireciona Whats)" },
    { value: "ultimas_unidades", label: "🔥 Modo 3 — Últimas Unidades (Liquidação)" },
    { value: "institucional", label: "🏛️ Modo 4 — Marca/Institucional (Acervo / História)" },
    { value: "pausado", label: "⏸️ Modo 5 — Pausado (Apenas Banner Manutenção)" },
  ];

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-6 font-mono text-xs w-full max-w-4xl pb-16">
      
      {/* Settings status overlay */}
      {statusMsg && (
        <div className={`flex items-start gap-2 text-[10px] leading-normal border p-4 rounded ${
          statusMsg.type === "success"
            ? "bg-green-950/10 border-green-900/30 text-green-400"
            : "bg-red-950/10 border-red-900/30 text-red-400"
        }`}>
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* 1. Global Mode selector */}
      <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
        <h2 className="font-display text-sm font-black uppercase tracking-tight text-white border-b border-zinc-900 pb-2">
          🛸 Controle de Modo de Órbita
        </h2>
        <div className="flex flex-col gap-1.5">
          <label className="text-zinc-500">Modo de Operação do Site</label>
          <select
            value={siteMode}
            onChange={(e) => setSiteMode(e.target.value)}
            className="h-10 w-full rounded border border-zinc-800 bg-zinc-950 px-3 text-white focus:border-green-500 outline-none"
          >
            {modeOptions.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-zinc-950 text-white">
                {opt.label}
              </option>
            ))}
          </select>
          <span className="text-[9px] text-zinc-600 mt-1">
            Muda o comportamento público do site instantaneamente (habilitando/desabilitando botões de checkout ou redirecionamentos).
          </span>
        </div>
      </div>

      {/* 2. Gonzaga Details & Shipping rates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
          <h2 className="font-display text-sm font-black uppercase tracking-tight text-white border-b border-zinc-900 pb-2">
            📍 Base Física & Canais
          </h2>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-zinc-500">WhatsApp de Contato (Com DDI)</label>
              <Input
                type="text"
                value={storePhone}
                onChange={(e) => setStorePhone(e.target.value)}
                className="bg-zinc-950 border-zinc-800 h-9"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-zinc-500">Endereço da Base Gonzaga</label>
              <Input
                type="text"
                value={storeAddress}
                onChange={(e) => setStoreAddress(e.target.value)}
                className="bg-zinc-950 border-zinc-800 h-9"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-zinc-500">Horário de Funcionamento</label>
              <Input
                type="text"
                value={storeHours}
                onChange={(e) => setStoreHours(e.target.value)}
                className="bg-zinc-950 border-zinc-800 h-9"
              />
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
          <h2 className="font-display text-sm font-black uppercase tracking-tight text-white border-b border-zinc-900 pb-2">
            🚚 Logística Terrestre (Frete)
          </h2>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-zinc-500">Valor do Frete Fixo (Santos)</label>
              <Input
                type="text"
                value={shippingFlatRate}
                onChange={(e) => setShippingFlatRate(e.target.value)}
                className="bg-zinc-950 border-zinc-800 h-9"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-zinc-500">Frete Grátis Acima de (R$)</label>
              <Input
                type="text"
                value={shippingFreeAbove}
                onChange={(e) => setShippingFreeAbove(e.target.value)}
                className="bg-zinc-950 border-zinc-800 h-9"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Home banner texts */}
      <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
        <h2 className="font-display text-sm font-black uppercase tracking-tight text-white border-b border-zinc-900 pb-2">
          📰 Textos da Home Page
        </h2>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-zinc-500">Chamada Principal (Headline)</label>
            <Input
              type="text"
              value={homeHeadline}
              onChange={(e) => setHomeHeadline(e.target.value)}
              className="bg-zinc-950 border-zinc-800 h-9"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-zinc-500">Subtítulo (Subheadline)</label>
            <Input
              type="text"
              value={homeSubheadline}
              onChange={(e) => setHomeSubheadline(e.target.value)}
              className="bg-zinc-950 border-zinc-800 h-9"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-zinc-500">Aviso do Topo (Barra Superior)</label>
            <Input
              type="text"
              value={topBarText}
              onChange={(e) => setTopBarText(e.target.value)}
              className="bg-zinc-950 border-zinc-800 h-9"
            />
          </div>
        </div>
      </div>

      {/* 4. SEO defaults */}
      <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
        <h2 className="font-display text-sm font-black uppercase tracking-tight text-white border-b border-zinc-900 pb-2">
          🔍 Indexadores e Metadados (SEO)
        </h2>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-zinc-500">Meta Title Padrão</label>
            <Input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className="bg-zinc-950 border-zinc-800 h-9"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-zinc-500">Meta Description Padrão</label>
            <textarea
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded p-2.5 text-white h-20 outline-none focus:border-green-500"
            />
          </div>
        </div>
      </div>

      {/* Save button floating bar */}
      <div className="sticky bottom-4 z-10 w-full flex justify-end">
        <Button
          type="submit"
          disabled={isSaving}
          className="bg-green-500 hover:bg-green-400 text-black font-mono font-bold tracking-tight h-10 px-8 flex items-center gap-2"
        >
          <Save className="h-4 w-4" /> {isSaving ? "Gravando Frequência..." : "Salvar Configurações"}
        </Button>
      </div>

    </form>
  );
}
