"use server";

import Stripe from "stripe";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { CartItem } from "@/types";
import { validateCoupon } from "./orders";
import { adjustStock } from "./inventory";

export async function createStripeCheckoutSession(formData: {
  items: CartItem[];
  email: string;
  name: string;
  phone: string;
  shipping_method: "retirada" | "frete_fixo" | "combinar";
  coupon_code?: string;
  shipping_address?: string;
  customer_notes?: string;
}) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "dummy_key_for_build", {
    apiVersion: "2025-01-27" as any,
  });
  const supabase = createAdminClient(); // use admin to write order logs during public session

  // 1. Double check stock before proceeding
  for (const item of formData.items) {
    const { data: variant, error: varError } = await supabase
      .from("product_variants")
      .select("stock_total")
      .eq("id", item.variant_id)
      .single();

    if (varError || !variant) {
      return { success: false, error: `Produto ${item.product_name} (${item.variant_label}) não foi encontrado.` };
    }

    if (variant.stock_total < item.quantity) {
      return { success: false, error: `Estoque insuficiente para ${item.product_name} (${item.variant_label}). Apenas ${variant.stock_total} restantes.` };
    }
  }

  // 2. Insert or find customer
  let customerId = null;
  const { data: existingCustomer } = await supabase
    .from("customers")
    .select("id")
    .eq("email", formData.email.trim())
    .maybeSingle();

  if (existingCustomer) {
    customerId = existingCustomer.id;
  } else {
    const { data: newCustomer, error: custError } = await supabase
      .from("customers")
      .insert({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
      })
      .select("id")
      .single();

    if (custError) throw custError;
    customerId = newCustomer.id;
  }

  // 3. Calculate financial totals
  let subtotal = formData.items.reduce((acc, item) => {
    const price = item.price_promo ?? item.price;
    return acc + price * item.quantity;
  }, 0);

  let discount = 0;
  let couponCode = null;
  if (formData.coupon_code) {
    const couponValidation = await validateCoupon(formData.coupon_code, subtotal);
    if (couponValidation.valid && couponValidation.discountAmount) {
      discount = couponValidation.discountAmount;
      couponCode = couponValidation.couponCode || null;
    }
  }

  // Get shipping settings
  const { data: shippingSetting } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "shipping_flat_rate")
    .single();

  const flatRate = shippingSetting ? Number(shippingSetting.value) : 25.00;
  const shipping_cost = formData.shipping_method === "frete_fixo" ? flatRate : 0.00;
  const total_amount = Math.max(0, subtotal - discount + shipping_cost);

  // 4. Create Order Record in DB (status: aguardando)
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      customer_id: customerId,
      payment_gateway: "stripe",
      subtotal,
      discount,
      shipping_cost,
      total_amount,
      shipping_method: formData.shipping_method,
      shipping_address: formData.shipping_address || null,
      coupon_code: couponCode || null,
      status_payment: "aguardando",
      status_delivery: "novo",
      customer_notes: formData.customer_notes || null,
    })
    .select("id")
    .single();

  if (orderError) throw orderError;

  // 5. Create Order Items and Reserve stock
  for (const item of formData.items) {
    await supabase.from("order_items").insert({
      order_id: order.id,
      variant_id: item.variant_id,
      product_name: item.product_name,
      variant_label: item.variant_label,
      quantity: item.quantity,
      unit_price: item.price_promo ?? item.price,
    });

    // Reserve stock to prevent double sales during checkout window
    await adjustStock(item.variant_id, item.quantity, "reserva", `Reserva para pedido online ${order.id}`);
  }

  // 6. Stripe Checkout Session Creation
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = formData.items.map((item) => {
    const priceToUse = item.price_promo ?? item.price;
    return {
      price_data: {
        currency: "brl",
        product_data: {
          name: `${item.product_name} - ${item.variant_label}`,
          images: item.image_url ? [item.image_url] : [],
        },
        unit_amount: Math.round(priceToUse * 100), // in cents
      },
      quantity: item.quantity,
    };
  });

  // Add shipping fee as line item if applicable
  if (shipping_cost > 0) {
    lineItems.push({
      price_data: {
        currency: "brl",
        product_data: {
          name: "Entrega - Frete Fixo Santos e Região",
        },
        unit_amount: Math.round(shipping_cost * 100),
      },
      quantity: 1,
    });
  }

  // Add discount discount in stripe if coupon applies
  const stripeDiscount: Stripe.Checkout.SessionCreateParams.Discount[] = [];
  if (discount > 0) {
    // Generate a temporary coupon in Stripe for this checkout session
    const stripeCoupon = await stripe.coupons.create({
      amount_off: Math.round(discount * 100),
      currency: "brl",
      duration: "once",
    });
    stripeDiscount.push({ coupon: stripeCoupon.id });
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card", "pix", "boleto" as any],
    line_items: lineItems,
    mode: "payment",
    discounts: stripeDiscount,
    success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/checkout/sucesso?session_id={CHECKOUT_SESSION_ID}&order_id=${order.id}`,
    cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/carrinho`,
    metadata: {
      order_id: order.id,
    },
  });

  // Link Stripe session back to order
  await supabase
    .from("orders")
    .update({ stripe_session_id: session.id })
    .eq("id", order.id);

  return { success: true, url: session.url };
}
