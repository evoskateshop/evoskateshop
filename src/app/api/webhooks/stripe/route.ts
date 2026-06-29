import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/server";
import { adjustStock } from "@/actions/inventory";

export async function POST(request: NextRequest) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "dummy_key_for_build", {
    apiVersion: "2025-01-27" as any,
  });
  const body = await request.text();
  const signature = request.headers.get("stripe-signature") || "";

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = createAdminClient();

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.order_id;

    if (!orderId) {
      console.warn("Webhook: Checkout session completed but no order_id metadata found.");
      return NextResponse.json({ received: true });
    }

    // 1. Get the order status
    const { data: order } = await supabase
      .from("orders")
      .select("status_payment")
      .eq("id", orderId)
      .single();

    if (order && order.status_payment !== "pago") {
      // 2. Mark order as Paid
      const { error: updateError } = await supabase
        .from("orders")
        .update({ status_payment: "pago", status_delivery: "novo" })
        .eq("id", orderId);

      if (updateError) {
        console.error(`Webhook: Failed to update order status for ${orderId}:`, updateError);
        return NextResponse.json({ error: "DB Update failed" }, { status: 500 });
      }

      // 3. Fetch order items to deduct stock
      const { data: items } = await supabase
        .from("order_items")
        .select("variant_id, quantity")
        .eq("order_id", orderId);

      if (items) {
        for (const item of items) {
          // Adjust stock: subtract quantity from total stock and also decrement reserved stock
          await adjustStock(
            item.variant_id,
            item.quantity,
            "venda_online",
            `Pedido online pago (Código Pedido: ${orderId})`
          );
        }
      }

      // 4. Update total_sold counter in products
      const { data: productsToUpdate } = await supabase
        .from("order_items")
        .select("variant:product_variants(product_id), quantity")
        .eq("order_id", orderId);

      if (productsToUpdate) {
        for (const item of productsToUpdate) {
          const productId = (item.variant as any)?.product_id;
          if (productId) {
            await supabase.rpc("increment_total_sold", {
              prod_id: productId,
              qty: item.quantity,
            });
          }
        }
      }
    }
  } else if (
    event.type === "payment_intent.payment_failed" ||
    event.type === "checkout.session.expired"
  ) {
    // If checkout fails or expires, we cancel the order and release reserved stock
    const session = event.data.object as any;
    // Find order by stripe_session_id
    const { data: order } = await supabase
      .from("orders")
      .select("id, status_payment")
      .eq("stripe_session_id", session.id || session.checkout_session_id)
      .maybeSingle();

    if (order && order.status_payment === "aguardando") {
      await supabase
        .from("orders")
        .update({ status_payment: "falhou", status_delivery: "cancelado" })
        .eq("id", order.id);

      // Release stock reservations
      const { data: items } = await supabase
        .from("order_items")
        .select("variant_id, quantity")
        .eq("order_id", order.id);

      if (items) {
        for (const item of items) {
          // Cancel reservation: subtracts quantity from stock_reserved
          await adjustStock(
            item.variant_id,
            item.quantity,
            "cancelamento",
            `Falha no checkout do pedido ${order.id} - Liberação de estoque`
          );
        }
      }
    }
  }

  return NextResponse.json({ received: true }, { status: 200 });
}
