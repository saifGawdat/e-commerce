"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface RecentlyViewedItem {
  id: string;
  productId: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  viewedAt: number;
}

interface RecentlyViewedState {
  items: RecentlyViewedItem[];
  addItem: (item: Omit<RecentlyViewedItem, "id" | "viewedAt">) => void;
  removeItem: (productId: string) => void;
  clearAll: () => void;
  getItems: (limit?: number) => RecentlyViewedItem[];
}

const MAX_ITEMS = 12;

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const items = get().items;
        // Remove if already exists (will re-add at the beginning)
        const filteredItems = items.filter((i) => i.productId !== item.productId);

        const newItem: RecentlyViewedItem = {
          ...item,
          id: `rv-${item.productId}-${Date.now()}`,
          viewedAt: Date.now(),
        };

        // Add to beginning and limit to MAX_ITEMS
        const updatedItems = [newItem, ...filteredItems].slice(0, MAX_ITEMS);

        set({ items: updatedItems });
      },

      removeItem: (productId) => {
        set({
          items: get().items.filter((item) => item.productId !== productId),
        });
      },

      clearAll: () => {
        set({ items: [] });
      },

      getItems: (limit = MAX_ITEMS) => {
        return get().items.slice(0, limit);
      },
    }),
    {
      name: "femlura-recently-viewed",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
