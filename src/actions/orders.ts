"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import { Order, PaymentStatus, DeliveryStatus, ManualPaymentMethod } from "@/types";
import { adjustStock } from "./inventory";
import { revalidatePath } from "next/cache";

export async function getOrders(filters: {
  statusPayment?: PaymentStatus;
  statusDelivery?: DeliveryStatus;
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
    .from("orders")
    .select(`
      *,
      customer:customers(*),
      items:order_items(*)
    `)
    .order("created_at", { ascending: false });

  if (filters.statusPayment) {
    query = query.eq("status_payment", filters.statusPayment);
  }
  if (filters.statusDelivery) {
    query = query.eq("status_delivery", filters.statusDelivery);
  }

  if (filters.limit) {
    const offset = filters.offset || 0;
    query = query.range(offset, offset + filters.limit - 1);
  }

  const { data, error } = await query;
  if (error) {
    console.error("Error retrieving orders:", error);
    return [];
  }

  return data as unknown as Order[];
}

export async function updateOrderStatus(
  orderId: string,
  updates: {
    status_payment?: PaymentStatus;
    status_delivery?: DeliveryStatus;
    internal_notes?: string;
  }
) {
  const supabase = await createClient();

  // Verify Admin Access
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");
  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!profile?.is_admin) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("orders")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId);

  if (error) throw error;

  revalidatePath("/admin/pedidos");
  return { success: true };
}

// ---- Coupon Validation ----

export async function validateCoupon(code: string, cartTotal: number) {
  const supabase = await createClient();
  const cleanedCode = code.trim().toUpperCase();

  const { data: coupon, error } = await supabase
    .from("coupons")
    .select("*")
    .eq("code", cleanedCode)
    .eq("active", true)
    .single();

  if (error || !coupon) {
    return { valid: false, error: "Cupom inválido ou expirado." };
  }

  // Check expiration date
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
    return { valid: false, error: "Cupom expirado." };
  }

  // Check usage limit
  if (coupon.limit_uses !== null && coupon.current_uses >= coupon.limit_uses) {
    return { valid: false, error: "Este cupom atingiu o limite de usos." };
  }

  // Check minimum order value
  if (coupon.min_order_value !== null && cartTotal < coupon.min_order_value) {
    return {
      valid: false,
      error: `Valor mínimo para este cupom é de R$ ${coupon.min_order_value.toFixed(2)}.`,
    };
  }

  // Calculate discount amount
  let discountAmount = 0;
  if (coupon.discount_type === "porcentagem") {
    discountAmount = cartTotal * (coupon.value / 100);
  } else {
    discountAmount = coupon.value;
  }

  return {
    valid: true,
    couponCode: coupon.code,
    discountType: coupon.discount_type,
    discountValue: coupon.value,
    discountAmount: Math.min(discountAmount, cartTotal),
  };
}

// ---- PDV Counter Manual Sales ----

export async function recordManualSale(formData: {
  customer_name?: string;
  customer_phone?: string;
  discount: number;
  payment_method: ManualPaymentMethod;
  notes?: string;
  items: { variant_id: string; product_name: string; variant_label: string; quantity: number; unit_price: number }[];
}) {
  const supabase = await createClient();

  // Verify Admin Access
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");
  const { data: profile } = await supabase.from("profiles").select("is_admin, id").eq("id", user.id).single();
  if (!profile?.is_admin) throw new Error("Unauthorized");

  // Calculate total amounts
  const subtotal = formData.items.reduce((acc, item) => acc + item.quantity * item.unit_price, 0);
  const totalAmount = Math.max(0, subtotal - formData.discount);

  // Use transaction behavior (manual queries)
  // 1. Create manual sale record
  const { data: sale, error: saleError } = await supabase
    .from("manual_sales")
    .insert({
      created_by: profile.id,
      customer_name: formData.customer_name || null,
      customer_phone: formData.customer_phone || null,
      subtotal,
      discount: formData.discount,
      total_amount: totalAmount,
      payment_method: formData.payment_method,
      notes: formData.notes || null,
    })
    .select("id")
    .single();

  if (saleError) throw saleError;

  // 2. Insert items and decrement stock
  for (const item of formData.items) {
    const { error: itemError } = await supabase
      .from("manual_sale_items")
      .insert({
        sale_id: sale.id,
        variant_id: item.variant_id,
        product_name: item.product_name,
        variant_label: item.variant_label || null,
        quantity: item.quantity,
        unit_price: item.unit_price,
      });

    if (itemError) throw itemError;

    // Trigger atomic stock decrement
    await adjustStock(
      item.variant_id,
      item.quantity,
      "venda_manual",
      `Venda manual física (Código Venda: ${sale.id})`
    );
  }

  revalidatePath("/admin/vendas-manuais");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/estoque");
  revalidatePath("/");

  return { success: true, saleId: sale.id };
}
