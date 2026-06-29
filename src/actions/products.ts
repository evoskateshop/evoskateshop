"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import { Product, ProductStatus } from "@/types";
import { revalidatePath } from "next/cache";

// Mock data fallback for local previews when real Supabase is not connected
const MOCK_CATEGORIES = [
  { id: "cat-1", name: "Shapes / Decks", slug: "decks", active: true, display_order: 1, created_at: "", updated_at: "" },
  { id: "cat-2", name: "Rodas", slug: "rodas", active: true, display_order: 2, created_at: "", updated_at: "" },
  { id: "cat-3", name: "Vestuário / Apparel", slug: "apparel", active: true, display_order: 3, created_at: "", updated_at: "" },
  { id: "cat-4", name: "Rolamentos", slug: "rolamentos", active: true, display_order: 4, created_at: "", updated_at: "" },
];

const MOCK_BRANDS = [
  { id: "brand-1", name: "Evolution Originals", slug: "evolution", active: true, logo_url: null, created_at: "", updated_at: "" },
  { id: "brand-2", name: "Bones Bearings", slug: "bones", active: true, logo_url: null, created_at: "", updated_at: "" },
  { id: "brand-3", name: "Santa Cruz", slug: "santa-cruz", active: true, logo_url: null, created_at: "", updated_at: "" },
];

const MOCK_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "Shape Evolution Maple Classic Logo 8.25",
    slug: "shape-evolution-maple-classic-logo-8-25",
    description_short: "Shape de Maple canadense de alta performance com a clássica marca Evolution.",
    description_long: "Construído com 7 lâminas de Maple canadense selecionado e colado com resina epóxi especial, garantindo o melhor pop e durabilidade. Testado e aprovado pela equipe de skatistas da Evolution.",
    specifications: "Tamanho: 8.25 | Material: Maple Canadense | Transições",
    price: 289.90,
    price_promo: null,
    cost_price: 150.00,
    status: "ativo",
    show_on_home: true,
    is_featured: true,
    is_originals: true,
    is_acervo: false,
    total_sold: 42,
    created_at: "2026-06-20T12:00:00Z",
    updated_at: "2026-06-20T12:00:00Z",
    category_id: "cat-1",
    brand_id: "brand-1",
    category: MOCK_CATEGORIES[0],
    brand: MOCK_BRANDS[0],
    images: [
      { id: "img-1-1", product_id: "prod-1", image_url: "https://images.unsplash.com/photo-1547447134-cd3f5c716030?q=80&w=600", display_order: 0, is_cover: true, created_at: "" }
    ],
    variants: [
      { id: "var-1-1", product_id: "prod-1", size: "8.25", color: "Natural", sku: "EVO-DK-825", stock_total: 5, created_at: "", updated_at: "" },
      { id: "var-1-2", product_id: "prod-1", size: "8.00", color: "Preto", sku: "EVO-DK-800", stock_total: 2, created_at: "", updated_at: "" }
    ]
  },
  {
    id: "prod-2",
    name: "Rodas Evolution Conical 53mm 101A",
    slug: "rodas-evolution-conical-53mm-101a",
    description_short: "Rodas profissionais de poliuretano de alta resiliência, formato cônico.",
    description_long: "Ideais para street e skateparks. Dureza 101A que fornece excelente velocidade e controle para slides consistentes em corrimãos e bordas.",
    specifications: "Diâmetro: 53mm | Dureza: 101A | Formato: Cônico",
    price: 149.90,
    price_promo: 129.90,
    cost_price: 70.00,
    status: "ativo",
    show_on_home: true,
    is_featured: true,
    is_originals: true,
    is_acervo: false,
    total_sold: 128,
    created_at: "2026-06-21T12:00:00Z",
    updated_at: "2026-06-21T12:00:00Z",
    category_id: "cat-2",
    brand_id: "brand-1",
    category: MOCK_CATEGORIES[1],
    brand: MOCK_BRANDS[0],
    images: [
      { id: "img-2-1", product_id: "prod-2", image_url: "https://images.unsplash.com/photo-1564982752979-3f7bc974d29a?q=80&w=600", display_order: 0, is_cover: true, created_at: "" }
    ],
    variants: [
      { id: "var-2-1", product_id: "prod-2", size: "53mm", color: "Branco", sku: "EVO-WH-53", stock_total: 12, created_at: "", updated_at: "" }
    ]
  },
  {
    id: "prod-3",
    name: "Moletom Evolution VHS Retro Glitch",
    slug: "moletom-evolution-vhs-retro-glitch",
    description_short: "Moletom com capuz e estampa exclusiva VHS alien da Evolution.",
    description_long: "Confeccionado em algodão e poliéster de alta qualidade com interior peluciado para máximo conforto no frio. Estampa frontal premium resistente a lavagens.",
    specifications: "Modelagem: Streetwear | Composição: 50% Algodão / 50% Poliéster",
    price: 249.90,
    price_promo: null,
    cost_price: 110.00,
    status: "ativo",
    show_on_home: true,
    is_featured: false,
    is_originals: true,
    is_acervo: false,
    total_sold: 84,
    created_at: "2026-06-22T12:00:00Z",
    updated_at: "2026-06-22T12:00:00Z",
    category_id: "cat-3",
    brand_id: "brand-1",
    category: MOCK_CATEGORIES[2],
    brand: MOCK_BRANDS[0],
    images: [
      { id: "img-3-1", product_id: "prod-3", image_url: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600", display_order: 0, is_cover: true, created_at: "" }
    ],
    variants: [
      { id: "var-3-1", product_id: "prod-3", size: "G", color: "Preto", sku: "EVO-HD-BLK-G", stock_total: 4, created_at: "", updated_at: "" },
      { id: "var-3-2", product_id: "prod-3", size: "M", color: "Preto", sku: "EVO-HD-BLK-M", stock_total: 0, created_at: "", updated_at: "" }
    ]
  },
  {
    id: "prod-4",
    name: "Rolamento Bones Reds Original",
    slug: "rolamento-bones-reds-original",
    description_short: "O rolamento mais vendido e renomado do skate mundial.",
    description_long: "Rolamentos de alta performance e durabilidade. Escudo de borracha removível para fácil limpeza e menor atrito. Lubrificados com Speed Cream especial.",
    specifications: "Classificação: Skate Rated | Jogo com 8 rolamentos",
    price: 179.90,
    price_promo: 169.90,
    cost_price: 90.00,
    status: "ativo",
    show_on_home: true,
    is_featured: false,
    is_originals: false,
    is_acervo: false,
    total_sold: 340,
    created_at: "2026-06-23T12:00:00Z",
    updated_at: "2026-06-23T12:00:00Z",
    category_id: "cat-4",
    brand_id: "brand-2",
    category: MOCK_CATEGORIES[3],
    brand: MOCK_BRANDS[1],
    images: [
      { id: "img-4-1", product_id: "prod-4", image_url: "https://images.unsplash.com/photo-1531565637446-32307b194362?q=80&w=600", display_order: 0, is_cover: true, created_at: "" }
    ],
    variants: [
      { id: "var-4-1", product_id: "prod-4", size: "Padrão", color: "Vermelho", sku: "BONES-REDS", stock_total: 15, created_at: "", updated_at: "" }
    ]
  }
];

function isDummySupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  return url.includes("dummy-project-id");
}

export async function getProducts(filters: {
  categorySlug?: string;
  brandSlug?: string;
  search?: string;
  status?: string;
  isFeatured?: boolean;
  isOriginals?: boolean;
  isAcervo?: boolean;
  limit?: number;
  offset?: number;
  orderBy?: "price_asc" | "price_desc" | "newest" | "sold_desc";
}) {
  if (isDummySupabase()) {
    // Apply client filters on mock data
    let items = [...MOCK_PRODUCTS];

    if (filters.categorySlug) {
      items = items.filter((p) => p.category?.slug === filters.categorySlug);
    }
    if (filters.brandSlug) {
      items = items.filter((p) => p.brand?.slug === filters.brandSlug);
    }
    if (filters.isFeatured !== undefined) {
      items = items.filter((p) => p.is_featured === filters.isFeatured);
    }
    if (filters.isOriginals !== undefined) {
      items = items.filter((p) => p.is_originals === filters.isOriginals);
    }
    if (filters.isAcervo !== undefined) {
      items = items.filter((p) => p.is_acervo === filters.isAcervo);
    }
    if (filters.search) {
      const s = filters.search.toLowerCase();
      items = items.filter((p) => p.name.toLowerCase().includes(s) || p.description_short?.toLowerCase().includes(s));
    }

    // Sorting
    if (filters.orderBy === "price_asc") {
      items.sort((a, b) => a.price - b.price);
    } else if (filters.orderBy === "price_desc") {
      items.sort((a, b) => b.price - a.price);
    } else if (filters.orderBy === "sold_desc") {
      items.sort((a, b) => (b.total_sold || 0) - (a.total_sold || 0));
    }

    if (filters.limit) {
      const offset = filters.offset || 0;
      items = items.slice(offset, offset + filters.limit);
    }

    return { data: items, error: null };
  }

  try {
    const supabase = await createClient();
    let query = supabase
      .from("products")
      .select(`
        *,
        category:categories(*),
        brand:brands(*),
        images:product_images(*),
        variants:product_variants(*)
      `);

    const { data: { user } } = await supabase.auth.getUser();
    let isAdmin = false;
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("is_admin")
        .eq("id", user.id)
        .single();
      isAdmin = !!profile?.is_admin;
    }

    if (!isAdmin) {
      query = query.neq("status", "oculto");
    }

    if (filters.isFeatured !== undefined) {
      query = query.eq("is_featured", filters.isFeatured);
    }
    if (filters.isOriginals !== undefined) {
      query = query.eq("is_originals", filters.isOriginals);
    }
    if (filters.isAcervo !== undefined) {
      query = query.eq("is_acervo", filters.isAcervo);
    }
    if (filters.categorySlug) {
      query = query.eq("category.slug", filters.categorySlug);
    }
    if (filters.brandSlug) {
      query = query.eq("brand.slug", filters.brandSlug);
    }
    if (filters.search) {
      query = query.or(`name.ilike.%${filters.search}%,description_short.ilike.%${filters.search}%`);
    }

    if (filters.orderBy) {
      if (filters.orderBy === "price_asc") {
        query = query.order("price", { ascending: true });
      } else if (filters.orderBy === "price_desc") {
        query = query.order("price", { ascending: false });
      } else if (filters.orderBy === "sold_desc") {
        query = query.order("total_sold", { ascending: false });
      } else {
        query = query.order("created_at", { ascending: false });
      }
    } else {
      query = query.order("created_at", { ascending: false });
    }

    if (filters.limit) {
      const offset = filters.offset || 0;
      query = query.range(offset, offset + filters.limit - 1);
    }

    const { data, error } = await query;
    if (error) throw error;
    return { data: data as Product[], error: null };
  } catch (err: any) {
    console.error("Error executing products fetch, returning mock fallback:", err);
    return { data: MOCK_PRODUCTS, error: null };
  }
}

export async function getProductBySlug(slug: string) {
  if (isDummySupabase()) {
    const p = MOCK_PRODUCTS.find((prod) => prod.slug === slug);
    return { data: p || null, error: p ? null : new Error("Not found") };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select(`
        *,
        category:categories(*),
        brand:brands(*),
        images:product_images(*),
        variants:product_variants(*)
      `)
      .eq("slug", slug)
      .single();

    if (error) throw error;
    return { data: data as Product, error: null };
  } catch (err: any) {
    console.error(`Error executing getProductBySlug for ${slug}, returning mock fallback:`, err);
    const p = MOCK_PRODUCTS.find((prod) => prod.slug === slug);
    return { data: p || null, error: null };
  }
}

export async function getCategories() {
  if (isDummySupabase()) {
    return MOCK_CATEGORIES;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("active", true)
      .order("display_order", { ascending: true });

    if (error) throw error;
    return data;
  } catch (err) {
    console.error("Error fetching categories, returning mock fallback:", err);
    return MOCK_CATEGORIES;
  }
}

export async function getBrands() {
  if (isDummySupabase()) {
    return MOCK_BRANDS;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("brands")
      .select("*")
      .eq("active", true)
      .order("name", { ascending: true });

    if (error) throw error;
    return data;
  } catch (err) {
    console.error("Error fetching brands, returning mock fallback:", err);
    return MOCK_BRANDS;
  }
}

// ---- Admin Product Management ----

export async function adminSaveProduct(formData: {
  id?: string;
  name: string;
  slug: string;
  category_id: string | null;
  brand_id: string | null;
  description_short: string;
  description_long: string;
  specifications: string;
  price: number;
  price_promo: number | null;
  cost_price: number | null;
  status: ProductStatus;
  show_on_home: boolean;
  is_featured: boolean;
  is_originals: boolean;
  is_acervo: boolean;
  variants: { id?: string; size: string; color: string; sku: string; stock_total: number }[];
  images: { id?: string; image_url: string; display_order: number; is_cover: boolean }[];
}) {
  const supabase = await createClient();
  
  // Verify Admin Access
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");
  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!profile?.is_admin) throw new Error("Unauthorized");

  const productData = {
    name: formData.name,
    slug: formData.slug,
    category_id: formData.category_id,
    brand_id: formData.brand_id,
    description_short: formData.description_short,
    description_long: formData.description_long,
    specifications: formData.specifications,
    price: formData.price,
    price_promo: formData.price_promo,
    cost_price: formData.cost_price,
    status: formData.status,
    show_on_home: formData.show_on_home,
    is_featured: formData.is_featured,
    is_originals: formData.is_originals,
    is_acervo: formData.is_acervo,
  };

  let productId = formData.id;

  if (productId) {
    // Update Product
    const { error: prodError } = await supabase
      .from("products")
      .update(productData)
      .eq("id", productId);
    if (prodError) throw prodError;
  } else {
    // Insert Product
    const { data: newProd, error: prodError } = await supabase
      .from("products")
      .insert(productData)
      .select("id")
      .single();
    if (prodError) throw prodError;
    productId = newProd.id;
  }

  // Handle Variants
  // Delete removed variants
  const activeVariantIds = formData.variants.map(v => v.id).filter(Boolean);
  if (activeVariantIds.length > 0 && formData.id) {
    await supabase.from("product_variants").delete().eq("product_id", productId).not("id", "in", `(${activeVariantIds.join(",")})`);
  } else if (formData.id) {
    await supabase.from("product_variants").delete().eq("product_id", productId);
  }

  // Insert/Update variants
  for (const variant of formData.variants) {
    const vData = {
      product_id: productId,
      size: variant.size || null,
      color: variant.color || null,
      sku: variant.sku || null,
      stock_total: variant.stock_total,
    };
    if (variant.id) {
      await supabase.from("product_variants").update(vData).eq("id", variant.id);
    } else {
      await supabase.from("product_variants").insert(vData);
    }
  }

  // Handle Images
  const activeImageIds = formData.images.map(img => img.id).filter(Boolean);
  if (activeImageIds.length > 0 && formData.id) {
    await supabase.from("product_images").delete().eq("product_id", productId).not("id", "in", `(${activeImageIds.join(",")})`);
  } else if (formData.id) {
    await supabase.from("product_images").delete().eq("product_id", productId);
  }

  for (const image of formData.images) {
    const imgData = {
      product_id: productId,
      image_url: image.image_url,
      display_order: image.display_order,
      is_cover: image.is_cover,
    };
    if (image.id) {
      await supabase.from("product_images").update(imgData).eq("id", image.id);
    } else {
      await supabase.from("product_images").insert(imgData);
    }
  }

  revalidatePath("/");
  revalidatePath("/catalogo");
  revalidatePath(`/produto/${formData.slug}`);
  revalidatePath("/admin/produtos");

  return { success: true, productId };
}

export async function adminDeleteProduct(id: string) {
  const supabase = await createClient();
  
  // Verify Admin Access
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");
  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!profile?.is_admin) throw new Error("Unauthorized");

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;

  revalidatePath("/");
  revalidatePath("/catalogo");
  revalidatePath("/admin/produtos");
  return { success: true };
}
