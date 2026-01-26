"use client";

import { useEffect, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/store/cart-store";

export function useSyncedCart() {
  const { data: session, status } = useSession();
  const { items, setItems, clearCart } = useCartStore();
  const hasSynced = useRef(false);
  const previousUserId = useRef<string | null>(null);

  // Sync cart on login
  const syncCart = useCallback(async () => {
    if (!session?.user?.id || hasSynced.current) return;

    try {
      const response = await fetch("/api/cart/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          localItems: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            size: item.size,
          })),
        }),
      });

      if (response.ok) {
        const { items: syncedItems } = await response.json();
        setItems(syncedItems);
        hasSynced.current = true;
      }
    } catch (error) {
      console.error("Failed to sync cart:", error);
    }
  }, [session?.user?.id, items, setItems]);

  // Clear local cart on logout
  useEffect(() => {
    const currentUserId = session?.user?.id || null;

    // User logged out
    if (previousUserId.current && !currentUserId) {
      clearCart();
      hasSynced.current = false;
    }

    // User logged in (new user)
    if (currentUserId && currentUserId !== previousUserId.current) {
      hasSynced.current = false;
    }

    previousUserId.current = currentUserId;
  }, [session?.user?.id, clearCart]);

  // Sync on login
  useEffect(() => {
    if (status === "authenticated" && !hasSynced.current) {
      syncCart();
    }
  }, [status, syncCart]);

  // Sync operations for authenticated users
  const addItem = useCallback(
    async (item: Parameters<typeof useCartStore.getState>["addItem"] extends (item: infer T) => void ? T : never) => {
      // Optimistic update
      useCartStore.getState().addItem(item);

      if (!session?.user?.id) return;

      try {
        await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: item.productId,
            quantity: item.quantity,
            size: item.size,
          }),
        });
      } catch (error) {
        console.error("Failed to add item to cart:", error);
      }
    },
    [session?.user?.id]
  );

  const removeItem = useCallback(
    async (id: string) => {
      // Optimistic update
      useCartStore.getState().removeItem(id);

      if (!session?.user?.id) return;

      try {
        await fetch(`/api/cart/${id}`, { method: "DELETE" });
      } catch (error) {
        console.error("Failed to remove item from cart:", error);
      }
    },
    [session?.user?.id]
  );

  const updateQuantity = useCallback(
    async (id: string, quantity: number) => {
      // Optimistic update
      useCartStore.getState().updateQuantity(id, quantity);

      if (!session?.user?.id) return;

      try {
        await fetch(`/api/cart/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity }),
        });
      } catch (error) {
        console.error("Failed to update cart quantity:", error);
      }
    },
    [session?.user?.id]
  );

  const clearCartSync = useCallback(async () => {
    // Optimistic update
    clearCart();

    if (!session?.user?.id) return;

    try {
      await fetch("/api/cart", { method: "DELETE" });
    } catch (error) {
      console.error("Failed to clear cart:", error);
    }
  }, [session?.user?.id, clearCart]);

  return {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart: clearCartSync,
    getTotal: useCartStore.getState().getTotal,
    getItemCount: useCartStore.getState().getItemCount,
    isAuthenticated: !!session?.user?.id,
  };
}
