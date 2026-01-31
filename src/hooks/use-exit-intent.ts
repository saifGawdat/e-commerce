"use client";

import { useEffect, useCallback } from "react";

export function useExitIntent(
  callback: () => void,
  enabled: boolean = true
) {
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      // Detect mouse leaving viewport from top (desktop exit intent)
      if (e.clientY < 10 && e.movementY < 0) {
        callback();
      }
    },
    [callback]
  );

  const handleVisibilityChange = useCallback(() => {
    // Detect tab/page switching (mobile fallback)
    if (document.visibilityState === "hidden") {
      callback();
    }
  }, [callback]);

  const handlePopState = useCallback(() => {
    // Detect back button (mobile exit intent)
    callback();
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;

    // Desktop: mouse exit detection
    document.addEventListener("mousemove", handleMouseMove);

    // Mobile fallback: visibility change and back button
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Add a history entry to catch back button
    if (typeof window !== "undefined") {
      window.history.pushState({ exitIntent: true }, "");
      window.addEventListener("popstate", handlePopState);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (typeof window !== "undefined") {
        window.removeEventListener("popstate", handlePopState);
      }
    };
  }, [enabled, handleMouseMove, handleVisibilityChange, handlePopState]);
}
