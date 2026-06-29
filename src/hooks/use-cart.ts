import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { CartStore, CartItem } from "@/types";

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      coupon_code: null,
      shipping_method: null,

      addItem: (newItem: CartItem) => {
        const currentItems = get().items;
        const existingItem = currentItems.find(
          (item) => item.variant_id === newItem.variant_id
        );

        if (existingItem) {
          const newQty = existingItem.quantity + newItem.quantity;
          if (newQty > newItem.stock_available) {
            // Cap at available stock
            set({
              items: currentItems.map((item) =>
                item.variant_id === newItem.variant_id
                  ? { ...item, quantity: newItem.stock_available }
                  : item
              ),
            });
          } else {
            set({
              items: currentItems.map((item) =>
                item.variant_id === newItem.variant_id
                  ? { ...item, quantity: newQty }
                  : item
              ),
            });
          }
        } else {
          set({ items: [...currentItems, newItem] });
        }
      },

      removeItem: (variantId: string) => {
        set({
          items: get().items.filter((item) => item.variant_id !== variantId),
        });
      },

      updateQuantity: (variantId: string, quantity: number) => {
        const currentItems = get().items;
        const item = currentItems.find((i) => i.variant_id === variantId);
        if (!item) return;

        const targetQty = Math.max(1, Math.min(quantity, item.stock_available));
        set({
          items: currentItems.map((i) =>
            i.variant_id === variantId ? { ...i, quantity: targetQty } : i
          ),
        });
      },

      setCoupon: (code: string | null) => {
        set({ coupon_code: code });
      },

      setShipping: (method: CartStore["shipping_method"]) => {
        set({ shipping_method: method });
      },

      clearCart: () => {
        set({ items: [], coupon_code: null, shipping_method: null });
      },

      totalItems: () => {
        return get().items.reduce((acc, item) => acc + item.quantity, 0);
      },

      subtotal: () => {
        return get().items.reduce((acc, item) => {
          const priceToUse = item.price_promo ?? item.price;
          return acc + priceToUse * item.quantity;
        }, 0);
      },
    }),
    {
      name: "evolution-cart-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
