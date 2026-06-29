"use server";

import { createClient } from "@/lib/supabase/server";
import { SiteMode } from "@/types";
import { revalidatePath } from "next/cache";

const MOCK_SETTINGS: Record<string, string> = {
  site_mode: "loja_ativa",
  store_phone: "5513996721133",
  store_address: "Rua Euclides da Cunha, 122, Gonzaga, Santos-SP",
  store_hours: "Segunda a Sábado das 10h às 19h",
  shipping_flat_rate: "25.00",
  shipping_free_above: "299.00",
  home_headline: "EVOLUTION SKATESHOP",
  home_subheadline: "EQUIPANDO A TRIPULAÇÃO DESDE 1999. MARCA AUTORAL E ACERVO HISTÓRICO.",
  top_bar_text: "🛸 FRETE FIXO R$ 25 PARA TODA A BAIXADA SANTISTA | GRÁTIS ACIMA DE R$ 299 🛸",
  seo_title: "Evolution Skateshop - Loja de Skate e Roupas Premium",
  seo_description: "A Evolution Skateshop é referência em skate, peças, decks de maple e vestuário premium em Santos desde 1999."
};

export async function getSiteSettings() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  if (url.includes("dummy-project-id")) {
    return MOCK_SETTINGS;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*");

    if (error) throw error;

    const settingsObj: Record<string, string> = {};
    data.forEach((item) => {
      settingsObj[item.key] = item.value;
    });

    return settingsObj;
  } catch (err) {
    console.error("Error fetching settings, returning mock fallback:", err);
    return MOCK_SETTINGS;
  }
}

export async function updateSiteSettings(settings: Record<string, string>) {
  const supabase = await createClient();
  
  // Verify Admin Access
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");
  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!profile?.is_admin) throw new Error("Unauthorized");

  const updates = Object.entries(settings).map(([key, value]) => ({
    key,
    value,
    updated_at: new Date().toISOString(),
  }));

  const { error } = await supabase
    .from("site_settings")
    .upsert(updates, { onConflict: "key" });

  if (error) {
    console.error("Error updating settings:", error);
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/admin/configuracoes");
  return { success: true };
}

export async function getDashboardStats() {
  const supabase = await createClient();

  // Verify Admin Access
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");
  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!profile?.is_admin) throw new Error("Unauthorized");

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);
  const startOfMonthIso = startOfMonth.toISOString();

  // 1. Monthly Revenue from Paid Online Orders
  const { data: onlineSales, error: onlineError } = await supabase
    .from("orders")
    .select("total_amount")
    .eq("status_payment", "pago")
    .gte("created_at", startOfMonthIso);

  // 2. Monthly Revenue from Manual Sales (physical shop / whatsapp)
  const { data: manualSales, error: manualError } = await supabase
    .from("manual_sales")
    .select("total_amount")
    .gte("sale_date", startOfMonthIso);

  if (onlineError || manualError) {
    console.error("Error retrieving revenue stats:", onlineError || manualError);
  }

  const onlineRevenue = (onlineSales || []).reduce((acc, o) => acc + Number(o.total_amount), 0);
  const manualRevenue = (manualSales || []).reduce((acc, m) => acc + Number(m.total_amount), 0);
  const totalRevenue = onlineRevenue + manualRevenue;

  // 3. Stock counts and alerts
  const { data: lowStockVariants } = await supabase
    .from("product_variants")
    .select(`
      id,
      size,
      color,
      stock_total,
      product:products(name, status)
    `)
    .lte("stock_total", 3)
    .gt("stock_total", 0)
    .eq("active", true);

  const { data: outOfStockVariants } = await supabase
    .from("product_variants")
    .select(`
      id,
      size,
      color,
      stock_total,
      product:products(name, status)
    `)
    .eq("stock_total", 0)
    .eq("active", true);

  // 4. Products by modes/flags counts
  const { count: acervoCount } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("is_acervo", true);

  const { count: vitrineCount } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("status", "vitrine");

  const { count: originalsCount } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("is_originals", true);

  // 5. Recent orders
  const { data: recentOrders } = await supabase
    .from("orders")
    .select(`
      id,
      total_amount,
      shipping_method,
      status_payment,
      status_delivery,
      created_at,
      customer:customers(name, phone)
    `)
    .order("created_at", { ascending: false })
    .limit(5);

  // 6. Recent manual sales
  const { data: recentManualSales } = await supabase
    .from("manual_sales")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5);

  return {
    totalRevenue,
    onlineRevenue,
    manualRevenue,
    lowStockCount: lowStockVariants?.length || 0,
    outOfStockCount: outOfStockVariants?.length || 0,
    acervoCount: acervoCount || 0,
    vitrineCount: vitrineCount || 0,
    originalsCount: originalsCount || 0,
    lowStockAlerts: lowStockVariants || [],
    outOfStockAlerts: outOfStockVariants || [],
    recentOrders: recentOrders || [],
    recentManualSales: recentManualSales || [],
  };
}
