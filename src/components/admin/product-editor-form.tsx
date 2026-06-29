"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminSaveProduct } from "@/actions/products";
import { Product, Category, Brand, ProductStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, Save, ArrowLeft, Image as ImageIcon } from "lucide-react";
import Link from "next/link";

interface ProductEditorFormProps {
  product: Product | null;
  categories: Category[];
  brands: Brand[];
}

export function ProductEditorForm({ product, categories, brands }: ProductEditorFormProps) {
  const router = useRouter();

  // Product Fields
  const [name, setName] = useState(product?.name || "");
  const [slug, setSlug] = useState(product?.slug || "");
  const [categoryId, setCategoryId] = useState(product?.category_id || "");
  const [brandId, setBrandId] = useState(product?.brand_id || "");
  const [descriptionShort, setDescriptionShort] = useState(product?.description_short || "");
  const [descriptionLong, setDescriptionLong] = useState(product?.description_long || "");
  const [specifications, setSpecifications] = useState(product?.specifications || "");
  const [price, setPrice] = useState(product?.price || 0);
  const [pricePromo, setPricePromo] = useState<number | null>(product?.price_promo || null);
  const [costPrice, setCostPrice] = useState<number | null>(product?.cost_price || null);
  const [status, setStatus] = useState<ProductStatus>(product?.status || "ativo");
  const [showOnHome, setShowOnHome] = useState(product?.show_on_home || false);
  const [isFeatured, setIsFeatured] = useState(product?.is_featured || false);
  const [isOriginals, setIsOriginals] = useState(product?.is_originals || false);
  const [isAcervo, setIsAcervo] = useState(product?.is_acervo || false);

  // Variants list
  const [variants, setVariants] = useState<{ id?: string; size: string; color: string; sku: string; stock_total: number }[]>(
    product?.variants?.map((v) => ({
      id: v.id,
      size: v.size || "",
      color: v.color || "",
      sku: v.sku || "",
      stock_total: v.stock_total,
    })) || [{ size: "", color: "", sku: "", stock_total: 1 }]
  );

  // Images list
  const [images, setImages] = useState<{ id?: string; image_url: string; display_order: number; is_cover: boolean }[]>(
    product?.images?.map((img) => ({
      id: img.id,
      image_url: img.image_url,
      display_order: img.display_order,
      is_cover: img.is_cover,
    })) || [{ image_url: "", display_order: 0, is_cover: true }]
  );

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Handlers
  const handleAddVariant = () => {
    setVariants([...variants, { size: "", color: "", sku: "", stock_total: 1 }]);
  };

  const handleRemoveVariant = (idx: number) => {
    setVariants(variants.filter((_, i) => i !== idx));
  };

  const handleUpdateVariant = (idx: number, fields: Partial<(typeof variants)[0]>) => {
    const updated = [...variants];
    updated[idx] = { ...updated[idx], ...fields };
    setVariants(updated);
  };

  const handleAddImage = () => {
    setImages([...images, { image_url: "", display_order: images.length, is_cover: false }]);
  };

  const handleRemoveImage = (idx: number) => {
    setImages(images.filter((_, i) => i !== idx));
  };

  const handleUpdateImage = (idx: number, fields: Partial<(typeof images)[0]>) => {
    const updated = [...images];
    updated[idx] = { ...updated[idx], ...fields };
    
    // Ensure only one image is marked as cover
    if (fields.is_cover) {
      updated.forEach((img, i) => {
        if (i !== idx) img.is_cover = false;
      });
    }
    
    setImages(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !slug) return;

    setIsSaving(true);
    setErrorMsg(null);

    // Validate images have at least one URL
    const validImages = images.filter((img) => img.image_url.trim() !== "");
    if (validImages.length === 0) {
      setErrorMsg("O produto necessita de pelo menos 1 imagem válida.");
      setIsSaving(false);
      return;
    }

    try {
      await adminSaveProduct({
        id: product?.id,
        name,
        slug: slug.trim().toLowerCase(),
        category_id: categoryId || null,
        brand_id: brandId || null,
        description_short: descriptionShort,
        description_long: descriptionLong,
        specifications: specifications,
        price,
        price_promo: pricePromo,
        cost_price: costPrice,
        status,
        show_on_home: showOnHome,
        is_featured: isFeatured,
        is_originals: isOriginals,
        is_acervo: isAcervo,
        variants: variants.filter((v) => v.size || v.color || v.sku || v.stock_total !== undefined),
        images: validImages,
      });

      alert("Dados do produto salvos!");
      router.push("/admin/produtos");
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Erro de conexão ao salvar produto.");
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 font-mono text-xs w-full max-w-4xl pb-16">
      
      {/* Header and actions */}
      <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
        <Link
          href="/admin/produtos"
          className="inline-flex items-center gap-2 font-mono text-[10px] text-zinc-500 hover:text-green-400 tracking-wider uppercase transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Cancelar
        </Link>
        <Button
          type="submit"
          disabled={isSaving}
          className="bg-green-500 hover:bg-green-400 text-black font-mono font-bold tracking-tight h-10 px-8 flex items-center gap-2"
        >
          <Save className="h-4 w-4" /> {isSaving ? "Salvando Dados..." : "Gravar Produto"}
        </Button>
      </div>

      {errorMsg && (
        <p className="text-[10px] text-red-500 leading-normal bg-red-950/10 border border-red-950/30 p-3 rounded">
          {errorMsg}
        </p>
      )}

      {/* 1. Core Fields */}
      <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
        <h2 className="font-display text-xs font-black uppercase text-zinc-400 border-b border-zinc-900 pb-2">
          Identificação do Produto
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-zinc-500">Nome do Produto</label>
            <Input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                // Auto generate slug if creating
                if (!product) {
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
                }
              }}
              className="bg-zinc-950 border-zinc-800 h-9"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-zinc-500">Slug URL Amigável</label>
            <Input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="bg-zinc-950 border-zinc-800 h-9"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-zinc-500">Categoria</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-9 w-full rounded border border-zinc-800 bg-zinc-950 px-3 text-white outline-none"
            >
              <option value="">Selecione...</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-zinc-500">Marca</label>
            <select
              value={brandId}
              onChange={(e) => setBrandId(e.target.value)}
              className="h-9 w-full rounded border border-zinc-800 bg-zinc-950 px-3 text-white outline-none"
            >
              <option value="">Selecione...</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. Prices & Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
          <h2 className="font-display text-xs font-black uppercase text-zinc-400 border-b border-zinc-900 pb-2">
            Valores (R$)
          </h2>
          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-zinc-500">Preço Venda</label>
              <Input
                type="number"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="bg-zinc-950 border-zinc-800 h-9"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-zinc-500">Preço Promo</label>
              <Input
                type="number"
                step="0.01"
                value={pricePromo || ""}
                placeholder="Nenhum"
                onChange={(e) => setPricePromo(e.target.value ? Number(e.target.value) : null)}
                className="bg-zinc-950 border-zinc-800 h-9"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-zinc-500">Custo Compra</label>
              <Input
                type="number"
                step="0.01"
                value={costPrice || ""}
                placeholder="Nenhum"
                onChange={(e) => setCostPrice(e.target.value ? Number(e.target.value) : null)}
                className="bg-zinc-950 border-zinc-800 h-9"
              />
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
          <h2 className="font-display text-xs font-black uppercase text-zinc-400 border-b border-zinc-900 pb-2">
            Status & Filtros
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-zinc-500">Status Produto</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProductStatus)}
                className="h-9 w-full rounded border border-zinc-800 bg-zinc-950 px-3 text-white outline-none"
              >
                <option value="ativo">Ativo (Compra online)</option>
                <option value="ultimas_unidades">Últimas Unidades</option>
                <option value="vitrine">Somente Vitrine (Zap)</option>
                <option value="acervo">Acervo (Histórico)</option>
                <option value="esgotado">Esgotado</option>
                <option value="oculto">Oculto (Painel apenas)</option>
              </select>
            </div>
            {/* Flags */}
            <div className="grid grid-cols-2 gap-2 text-[9px] uppercase tracking-wide">
              <label className="flex items-center gap-2 text-zinc-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showOnHome}
                  onChange={(e) => setShowOnHome(e.target.checked)}
                  className="accent-green-500 h-3.5 w-3.5"
                />
                Home Page
              </label>
              <label className="flex items-center gap-2 text-zinc-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="accent-green-500 h-3.5 w-3.5"
                />
                Destaque
              </label>
              <label className="flex items-center gap-2 text-zinc-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isOriginals}
                  onChange={(e) => setIsOriginals(e.target.checked)}
                  className="accent-green-500 h-3.5 w-3.5"
                />
                Originals
              </label>
              <label className="flex items-center gap-2 text-zinc-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAcervo}
                  onChange={(e) => setIsAcervo(e.target.checked)}
                  className="accent-green-500 h-3.5 w-3.5"
                />
                Acervo
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Descriptions */}
      <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
        <h2 className="font-display text-xs font-black uppercase text-zinc-400 border-b border-zinc-900 pb-2">
          Textos Descritivos
        </h2>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-zinc-500">Descrição Curta (Vitrine)</label>
            <Input
              type="text"
              value={descriptionShort}
              onChange={(e) => setDescriptionShort(e.target.value)}
              className="bg-zinc-950 border-zinc-800 h-9"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-zinc-500">Descrição Longa (Detalhe do Produto)</label>
            <textarea
              value={descriptionLong}
              onChange={(e) => setDescriptionLong(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded p-2.5 text-white h-24 outline-none focus:border-green-500"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-zinc-500">Especificações Técnicas (Medidas, materiais)</label>
            <Input
              type="text"
              placeholder="Ex: Shape de Maple canadense 8.25"
              value={specifications}
              onChange={(e) => setSpecifications(e.target.value)}
              className="bg-zinc-950 border-zinc-800 h-9"
            />
          </div>
        </div>
      </div>

      {/* 4. Images URLs */}
      <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
          <h2 className="font-display text-xs font-black uppercase text-zinc-400 flex items-center gap-1.5">
            <ImageIcon className="h-4 w-4 text-green-400" /> URLs das Imagens
          </h2>
          <button
            type="button"
            onClick={handleAddImage}
            className="text-[9px] uppercase tracking-wide text-green-400 hover:text-green-300 font-bold"
          >
            + Adicionar Imagem
          </button>
        </div>

        <div className="flex flex-col gap-3 font-mono">
          {images.map((img, idx) => (
            <div key={idx} className="flex gap-4 items-center">
              <div className="flex-1 flex flex-col gap-1">
                <Input
                  type="text"
                  placeholder="https://exemplo.com/imagem.jpg"
                  value={img.image_url}
                  onChange={(e) => handleUpdateImage(idx, { image_url: e.target.value })}
                  className="bg-zinc-950 border-zinc-800 h-8 text-[10px]"
                />
              </div>
              <div className="flex items-center gap-4 shrink-0 text-[10px] uppercase text-zinc-500">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={img.is_cover}
                    onChange={(e) => handleUpdateImage(idx, { is_cover: e.target.checked })}
                    className="accent-green-500"
                  />
                  Capa
                </label>
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  className="text-zinc-700 hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Product Variants (sizes, colors, stock) */}
      <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
          <h2 className="font-display text-xs font-black uppercase text-zinc-400">
            Tamanhos / Variantes & Estoque
          </h2>
          <button
            type="button"
            onClick={handleAddVariant}
            className="text-[9px] uppercase tracking-wide text-green-400 hover:text-green-300 font-bold"
          >
            + Adicionar Variante
          </button>
        </div>

        <div className="flex flex-col gap-3 font-mono text-[10px]">
          {variants.map((v, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-3 items-center">
              <div className="col-span-3 flex flex-col gap-1">
                <Input
                  type="text"
                  placeholder="Tamanho (Ex: 40)"
                  value={v.size}
                  onChange={(e) => handleUpdateVariant(idx, { size: e.target.value })}
                  className="bg-zinc-950 border-zinc-800 h-8"
                />
              </div>
              <div className="col-span-3 flex flex-col gap-1">
                <Input
                  type="text"
                  placeholder="Cor (Ex: Preto)"
                  value={v.color}
                  onChange={(e) => handleUpdateVariant(idx, { color: e.target.value })}
                  className="bg-zinc-950 border-zinc-800 h-8"
                />
              </div>
              <div className="col-span-3 flex flex-col gap-1">
                <Input
                  type="text"
                  placeholder="SKU"
                  value={v.sku}
                  onChange={(e) => handleUpdateVariant(idx, { sku: e.target.value })}
                  className="bg-zinc-950 border-zinc-800 h-8"
                />
              </div>
              <div className="col-span-2 flex flex-col gap-1">
                <Input
                  type="number"
                  placeholder="Estoque"
                  value={v.stock_total}
                  onChange={(e) => handleUpdateVariant(idx, { stock_total: Number(e.target.value) })}
                  className="bg-zinc-950 border-zinc-800 h-8"
                />
              </div>
              <div className="col-span-1 flex justify-center">
                <button
                  type="button"
                  onClick={() => handleRemoveVariant(idx)}
                  className="text-zinc-700 hover:text-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </form>
  );
}
