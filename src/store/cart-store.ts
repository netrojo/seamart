"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem } from "@/types";

/** Identifies a cart line: product + variant (plain products use ""). */
export function cartLineKey(item: Pick<CartItem, "productId"> & Partial<Pick<CartItem, "variantId">>) {
  return `${item.productId}:${item.variantId ?? ""}`;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeLine: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
  getSubtotal: () => number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      addItem: (item) => {
        const quantity = item.quantity ?? 1;
        const key = cartLineKey(item);
        set((state) => {
          const existing = state.items.find((i) => cartLineKey(i) === key);
          if (existing) {
            return {
              items: state.items.map((i) =>
                cartLineKey(i) === key
                  ? { ...i, quantity: Math.min(i.quantity + quantity, i.stock) }
                  : i,
              ),
            };
          }
          const { quantity: _qty, ...rest } = item;
          void _qty;
          return {
            items: [
              ...state.items,
              {
                ...rest,
                variantName: rest.variantName ?? null,
                quantity: Math.min(quantity, item.stock),
              },
            ],
          };
        });
      },

      removeLine: (key) =>
        set((state) => ({
          items: state.items.filter((i) => cartLineKey(i) !== key),
        })),

      updateQuantity: (key, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            cartLineKey(i) === key
              ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock)) }
              : i,
          ),
        })),

      clearCart: () => set({ items: [] }),

      getSubtotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    {
      name: "seamart-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    },
  ),
);