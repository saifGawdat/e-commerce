"use client";

import { useEffect, useRef } from "react";

interface UseTrackViewOptions {
  productId: string;
  source?: string;
  delay?: number; // Delay before tracking (ms)
}

export function useTrackView({ productId, source, delay = 2000 }: UseTrackViewOptions) {
  const hasTracked = useRef(false);

  useEffect(() => {
    if (hasTracked.current || !productId) return;

    const timer = setTimeout(async () => {
      if (hasTracked.current) return;

      try {
        await fetch("/api/analytics/view", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, source }),
        });
        hasTracked.current = true;
      } catch (error) {
        console.error("Failed to track view:", error);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [productId, source, delay]);
}

// Function to track clicks (for use in event handlers)
export async function trackClick(productId: string, action: "add_to_cart" | "add_to_wishlist" | "buy_now") {
  try {
    await fetch("/api/analytics/click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, action }),
    });
  } catch (error) {
    console.error("Failed to track click:", error);
  }
}
