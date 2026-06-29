/* ============================================
   Evolution OS — Type Definitions
   ============================================ */

// ---- Site Modes ----
export type SiteMode =
  | "loja_ativa"
  | "vitrine"
  | "ultimas_unidades"
  | "institucional"
  | "pausado";

// ---- Product Status ----
export type ProductStatus =
  | "ativo"
  | "ultimas_unidades"
  | "vitrine"
  | "acervo"
  | "originals"
  | "esgotado"
  | "oculto";

// ---- Order Payment Status ----
export type PaymentStatus =
  | "aguardando"
  | "pago"
  | "falhou"
  | "reembolsado"
  | "cancelado";

// ---- Order Delivery Status ----
export type DeliveryStatus =
  | "novo"
  | "em_separacao"
  | "pronto_retirada"
  | "enviado"
  | "entregue"
  | "cancelado";

// ---- Inventory Movement Types ----
export type InventoryMovementType =
  | "entrada"
  | "venda_online"
  | "venda_manual"
  | "ajuste"
  | "devolucao"
  | "perda"
  | "reserva"
  | "cancelamento";

// ---- Manual Sale Payment Methods ----
export type ManualPaymentMethod =
  | "pix"
  | "dinheiro"
  | "cartao"
  | "transferencia"
  | "outro";

// ---- Coupon Discount Type ----
export type CouponDiscountType = "porcentagem" | "valor_fixo";

// ---- Payment Gateway ----
export type PaymentGateway = "stripe" | "mercadopago";

// ---- Database Models ----

export interface Category {
  id: string;
  name: string;
  slug: string;
  display_order: number;
  active: boolean;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  active: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category_id: string | null;
  brand_id: string | null;
  description_short: string | null;
  description_long: string | null;
  specifications: string | null;
  price: number;
  price_promo: number | null;
  cost_price: number | null;
  status: ProductStatus;
  show_on_home: boolean;
  is_featured: boolean;
  is_originals: boolean;
  is_acervo: boolean;
  total_sold: number;
  created_at: string;
  updated_at: string;
  // Joined fields
  category?: Category;
  brand?: Brand;
  images?: ProductImage[];
  variants?: ProductVariant[];
}

export interface ProductVariant {
  id: string;
  product_id: string;
  size: string | null;
  color: string | null;
  sku: string | null;
  stock_total: number;
  stock_reserved: number;
  active: boolean;
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  alt_text: string | null;
  display_order: number;
  is_cover: boolean;
}

export interface InventoryMovement {
  id: string;
  variant_id: string;
  type: InventoryMovementType;
  quantity: number;
  reason: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  // Joined
  variant?: ProductVariant & { product?: Product };
}

export interface Customer {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  notes: string | null;
  created_at: string;
}

export interface Order {
  id: string;
  customer_id: string | null;
  stripe_session_id: string | null;
  mp_preference_id: string | null;
  payment_gateway: PaymentGateway | null;
  subtotal: number;
  discount: number;
  shipping_cost: number;
  total_amount: number;
  shipping_method: string | null;
  shipping_address: string | null;
  coupon_code: string | null;
  status_payment: PaymentStatus;
  status_delivery: DeliveryStatus;
  customer_notes: string | null;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
  // Joined
  customer?: Customer;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  variant_id: string;
  product_name: string;
  variant_label: string | null;
  quantity: number;
  unit_price: number;
}

export interface ManualSale {
  id: string;
  created_by: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  subtotal: number;
  discount: number;
  total_amount: number;
  payment_method: ManualPaymentMethod;
  notes: string | null;
  sale_date: string;
  created_at: string;
  // Joined
  items?: ManualSaleItem[];
}

export interface ManualSaleItem {
  id: string;
  sale_id: string;
  variant_id: string;
  product_name: string;
  variant_label: string | null;
  quantity: number;
  unit_price: number;
}

export interface Coupon {
  id: string;
  code: string;
  discount_type: CouponDiscountType;
  value: number;
  min_order_value: number | null;
  limit_uses: number | null;
  current_uses: number;
  expires_at: string | null;
  active: boolean;
  created_at: string;
}

export interface SiteSetting {
  id: string;
  key: string;
  value: string;
  type: string;
  updated_at: string;
}

export interface TimelineItem {
  id: string;
  year: number;
  title: string;
  description: string | null;
  image_url: string | null;
  display_order: number;
  active: boolean;
  created_at: string;
}

export interface ContentPage {
  id: string;
  slug: string;
  title: string;
  content: string;
  meta_title: string | null;
  meta_description: string | null;
  updated_at: string;
}

// ---- Cart Types (Zustand) ----

export interface CartItem {
  variant_id: string;
  product_id: string;
  product_name: string;
  product_slug: string;
  variant_label: string;
  image_url: string | null;
  price: number;
  price_promo: number | null;
  quantity: number;
  stock_available: number;
}

export interface CartStore {
  items: CartItem[];
  coupon_code: string | null;
  shipping_method: "retirada" | "frete_fixo" | "combinar" | null;
  addItem: (item: CartItem) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  setCoupon: (code: string | null) => void;
  setShipping: (method: CartStore["shipping_method"]) => void;
  clearCart: () => void;
  totalItems: () => number;
  subtotal: () => number;
}
