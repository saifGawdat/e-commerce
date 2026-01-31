"use client";

import { useEffect, useRef } from "react";
import { nanoid } from "nanoid";

const SESSION_KEY = "femlura_visitor_session";

function getSessionId(): string {
  if (typeof window === "undefined") return "";

  let sessionId = sessionStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = nanoid();
    sessionStorage.setItem(SESSION_KEY, sessionId);
  }
  return sessionId;
}

export function useVisitorHeartbeat(
  productId: string,
  enabled: boolean = true
) {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!enabled || !productId) return;

    const sessionId = getSessionId();
    if (!sessionId) return;

    const sendHeartbeat = async () => {
      try {
        await fetch("/api/engagement/visitors/heartbeat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, sessionId }),
        });
      } catch (error) {
        // Silently fail heartbeat
        console.debug("Heartbeat failed:", error);
      }
    };

    // Send initial heartbeat
    sendHeartbeat();

    // Send heartbeat every 30 seconds
    intervalRef.current = setInterval(sendHeartbeat, 30000);

    // Cleanup on unmount or when leaving page
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        // Clear interval when page is hidden
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      } else if (document.visibilityState === "visible") {
        // Resume heartbeat when page is visible again
        sendHeartbeat();
        if (!intervalRef.current) {
          intervalRef.current = setInterval(sendHeartbeat, 30000);
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [productId, enabled]);
}
