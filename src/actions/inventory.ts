"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import { InventoryMovementType, InventoryMovement } from "@/types";
import { revalidatePath } from "next/cache";

export async function adjustStock(
  variantId: string,
  quantityChange: number,
  type: InventoryMovementType,
  reason?: string,
  notes?: string
) {
  // Use admin client to perform stock updates with bypass since it can happen via stripe webhook
  const supabase = createAdminClient();

  // 1. Get current stock
  const { data: variant, error: varError } = await supabase
    .from("product_variants")
    .select("stock_total, stock_reserved, product_id")
    .eq("id", variantId)
    .single();

  if (varError || !variant) {
    throw new Error(`Variant ${variantId} not found`);
  }

  let newStockTotal = variant.stock_total;
  let newStockReserved = variant.stock_reserved;

  // Calculate new values based on movement type
  if (type === "entrada" || type === "devolucao" || type === "cancelamento") {
    newStockTotal += quantityChange;
    if (type === "cancelamento") {
      // Release reservation
      newStockReserved = Math.max(0, newStockReserved - quantityChange);
    }
  } else if (type === "venda_online" || type === "venda_manual" || type === "perda" || type === "ajuste") {
    newStockTotal = Math.max(0, newStockTotal - quantityChange);
    if (type === "venda_online") {
      // Settle reservation
      newStockReserved = Math.max(0, newStockReserved - quantityChange);
    }
  } else if (type === "reserva") {
    newStockReserved += quantityChange;
  }

  // 2. Perform Atomic Update in DB
  const { error: updateError } = await supabase
    .from("product_variants")
    .update({
      stock_total: newStockTotal,
      stock_reserved: newStockReserved,
    })
    .eq("id", variantId);

  if (updateError) {
    throw new Error(`Failed to update stock: ${updateError.message}`);
  }

  // 3. Write inventory movement log
  const { data: { user } } = await supabase.auth.getUser();
  const operator = user?.email || "system_webhook";

  const { error: logError } = await supabase
    .from("inventory_movements")
    .insert({
      variant_id: variantId,
      type,
      quantity: quantityChange,
      reason: reason || null,
      notes: notes || null,
      created_by: operator,
    });

  if (logError) {
    console.error("Failed to write inventory movement log:", logError);
  }

  // 4. If product stock is now 0 for all variants, mark product as esgotado
  const { data: siblingVariants } = await supabase
    .from("product_variants")
    .select("stock_total")
    .eq("product_id", variant.product_id)
    .eq("active", true);

  const totalProductStock = (siblingVariants || []).reduce((acc, v) => acc + v.stock_total, 0);
  if (totalProductStock === 0) {
    await supabase
      .from("products")
      .update({ status: "esgotado" })
      .eq("id", variant.product_id);
  } else {
    // If it was esgotado and now has stock, reset to ativo or ultimas_unidades
    const { data: product } = await supabase
      .from("products")
      .select("status")
      .eq("id", variant.product_id)
      .single();

    if (product?.status === "esgotado") {
      await supabase
        .from("products")
        .update({ status: totalProductStock <= 3 ? "ultimas_unidades" : "ativo" })
        .eq("id", variant.product_id);
    }
  }

  revalidatePath("/admin/estoque");
  revalidatePath("/admin/produtos");
  revalidatePath("/");
  return { success: true };
}

export async function getInventoryMovements(filters: {
  variantId?: string;
  limit?: number;
  offset?: number;
}) {
  const supabase = await createClient();

  // Verify Admin Access
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");
  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!profile?.is_admin) throw new Error("Unauthorized");

  let query = supabase
    .from("inventory_movements")
    .select(`
      *,
      variant:product_variants(
        size,
        color,
        product:products(name)
      )
    `)
    .order("created_at", { ascending: false });

  if (filters.variantId) {
    query = query.eq("variant_id", filters.variantId);
  }

  if (filters.limit) {
    const offset = filters.offset || 0;
    query = query.range(offset, offset + filters.limit - 1);
  }

  const { data, error } = await query;
  if (error) {
    console.error("Error retrieving movements:", error);
    return [];
  }

  return data as unknown as InventoryMovement[];
}
