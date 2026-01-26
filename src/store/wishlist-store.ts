"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { WishlistItem, WishlistState } from "@/types";

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const items = get().items;
        const exists = items.some((i) => i.productId === item.productId);

        if (!exists) {
          const id = `wishlist-${item.productId}-${Date.now()}`;
          set({ items: [...items, { ...item, id }] });
        }
      },

      removeItem: (productId) => {
        set({
          items: get().items.filter((item) => item.productId !== productId),
        });
      },

      isInWishlist: (productId) => {
        return get().items.some((item) => item.productId === productId);
      },

      clearWishlist: () => {
        set({ items: [] });
      },

      setItems: (items) => {
        set({ items });
      },
    }),
    {
      name: "femlura-wishlist",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
