"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/types";
import { adminDeleteProduct } from "@/actions/products";
import { Button } from "@/components/ui/button";
import { Plus, Edit2, Trash2, ShieldAlert } from "lucide-react";

interface ProductsListProps {
  initialProducts: Product[];
}

export function ProductsList({ initialProducts }: ProductsListProps) {
  const [products, setProducts] = useState(initialProducts);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Tem certeza que deseja desintegrar o produto "${name}"? Isso é permanente.`)) return;

    try {
      const res = await adminDeleteProduct(id);
      if (res.success) {
        setProducts(products.filter((p) => p.id !== id));
        alert("Produto deletado com sucesso.");
      }
    } catch (err) {
      alert("Erro ao excluir produto.");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ativo":
        return "bg-green-500 text-black";
      case "ultimas_unidades":
        return "bg-amber-500 text-black";
      case "vitrine":
        return "bg-zinc-800 text-zinc-400 border border-zinc-700";
      case "acervo":
        return "bg-zinc-900 text-zinc-600 border border-zinc-800";
      case "originals":
        return "bg-green-400 text-black";
      case "esgotado":
        return "bg-red-950 text-red-300 border border-red-900";
      case "oculto":
        return "bg-zinc-950 text-zinc-600 border border-zinc-900 border-dashed";
      default:
        return "bg-zinc-800 text-zinc-400";
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Top Action Bar */}
      <div className="flex justify-end">
        <Link href="/admin/produtos/novo">
          <Button className="bg-green-500 hover:bg-green-400 text-black font-mono font-bold tracking-tight h-10 px-6 flex items-center gap-2">
            <Plus className="h-4 w-4" /> Adicionar Produto
          </Button>
        </Link>
      </div>

      {/* Products Table container */}
      <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
        {products && products.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-[10px]">
              <thead>
                <tr className="border-b border-zinc-900 text-zinc-500 uppercase tracking-wider text-[8px] font-semibold">
                  <th className="pb-3">Capa</th>
                  <th className="pb-3">Nome / Marca</th>
                  <th className="pb-3">Categoria</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Preço</th>
                  <th className="pb-3 text-right">Preço Promo</th>
                  <th className="pb-3 text-right">Vendas</th>
                  <th className="pb-3 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900/50">
                {products.map((product) => {
                  const coverImage =
                    product.images?.find((img) => img.is_cover)?.image_url ||
                    product.images?.[0]?.image_url ||
                    "";
                  
                  return (
                    <tr key={product.id} className="hover:bg-zinc-950/50 group">
                      {/* Image Thumbnail */}
                      <td className="py-3">
                        <div className="relative h-10 w-10 overflow-hidden rounded bg-zinc-900 border border-zinc-800">
                          {coverImage ? (
                            <Image src={coverImage} alt={product.name} fill className="object-cover" sizes="40px" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[7px] text-zinc-700">SEM CAPA</div>
                          )}
                        </div>
                      </td>

                      {/* Name / Brand */}
                      <td className="py-3">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-white font-bold group-hover:text-green-400 transition-colors">{product.name}</span>
                          <span className="text-zinc-600 text-[9px] uppercase tracking-widest">{product.brand?.name || "-"}</span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 text-zinc-400">
                        {product.category?.name || "-"}
                      </td>

                      {/* Status */}
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${getStatusBadge(product.status)}`}>
                          {product.status}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="py-3 text-right text-zinc-300">
                        R$ {Number(product.price).toFixed(2)}
                      </td>

                      {/* Promo Price */}
                      <td className="py-3 text-right text-green-400">
                        {product.price_promo ? `R$ ${Number(product.price_promo).toFixed(2)}` : "-"}
                      </td>

                      {/* Total Sold */}
                      <td className="py-3 text-right text-zinc-500 font-bold">
                        {product.total_sold}
                      </td>

                      {/* Actions */}
                      <td className="py-3">
                        <div className="flex items-center justify-center gap-2">
                          <Link href={`/admin/produtos/${product.id}`} title="Editar">
                            <button className="text-zinc-600 hover:text-green-400 p-1.5 rounded bg-zinc-950 border border-zinc-900 hover:border-green-500/20">
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                          </Link>
                          <button
                            onClick={() => handleDelete(product.id, product.name)}
                            title="Desintegrar"
                            className="text-zinc-600 hover:text-red-500 p-1.5 rounded bg-zinc-950 border border-zinc-900 hover:border-red-500/20"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center text-zinc-600 font-mono">
            <ShieldAlert className="h-8 w-8 mb-2" />
            <p className="text-[10px]">Nenhum produto cadastrado na nave.</p>
          </div>
        )}
      </div>
    </div>
  );
}
