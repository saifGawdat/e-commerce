"use client";

import { useEffect, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { useWishlistStore } from "@/store/wishlist-store";

export function useSyncedWishlist() {
  const { data: session, status } = useSession();
  const { items, setItems, clearWishlist } = useWishlistStore();
  const hasSynced = useRef(false);
  const previousUserId = useRef<string | null>(null);

  // Sync wishlist on login
  const syncWishlist = useCallback(async () => {
    if (!session?.user?.id || hasSynced.current) return;

    try {
      const response = await fetch("/api/wishlist/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          localItems: items.map((item) => ({
            productId: item.productId,
          })),
        }),
      });

      if (response.ok) {
        const { items: syncedItems } = await response.json();
        setItems(syncedItems);
        hasSynced.current = true;
      }
    } catch (error) {
      console.error("Failed to sync wishlist:", error);
    }
  }, [session?.user?.id, items, setItems]);

  // Clear local wishlist on logout
  useEffect(() => {
    const currentUserId = session?.user?.id || null;

    // User logged out
    if (previousUserId.current && !currentUserId) {
      clearWishlist();
      hasSynced.current = false;
    }

    // User logged in (new user)
    if (currentUserId && currentUserId !== previousUserId.current) {
      hasSynced.current = false;
    }

    previousUserId.current = currentUserId;
  }, [session?.user?.id, clearWishlist]);

  // Sync on login
  useEffect(() => {
    if (status === "authenticated" && !hasSynced.current) {
      syncWishlist();
    }
  }, [status, syncWishlist]);

  // Sync operations for authenticated users
  const addItem = useCallback(
    async (item: { productId: string; name: string; slug: string; price: number; image: string }) => {
      // Optimistic update
      useWishlistStore.getState().addItem(item);

      if (!session?.user?.id) return;

      try {
        await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: item.productId }),
        });
      } catch (error) {
        console.error("Failed to add item to wishlist:", error);
      }
    },
    [session?.user?.id]
  );

  const removeItem = useCallback(
    async (productId: string) => {
      // Optimistic update
      useWishlistStore.getState().removeItem(productId);

      if (!session?.user?.id) return;

      try {
        await fetch(`/api/wishlist/${productId}`, { method: "DELETE" });
      } catch (error) {
        console.error("Failed to remove item from wishlist:", error);
      }
    },
    [session?.user?.id]
  );

  const clearWishlistSync = useCallback(async () => {
    // Optimistic update
    clearWishlist();

    if (!session?.user?.id) return;

    try {
      await fetch("/api/wishlist", { method: "DELETE" });
    } catch (error) {
      console.error("Failed to clear wishlist:", error);
    }
  }, [session?.user?.id, clearWishlist]);

  return {
    items,
    addItem,
    removeItem,
    clearWishlist: clearWishlistSync,
    isInWishlist: useWishlistStore.getState().isInWishlist,
    isAuthenticated: !!session?.user?.id,
  };
}
