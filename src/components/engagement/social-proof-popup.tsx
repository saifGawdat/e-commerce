"use client";

import * as React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingBag } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useEngagement } from "@/providers/engagement-provider";

interface SocialProofEvent {
  id: string;
  productName: string;
  productImage: string | null;
  customerName: string;
  customerCity: string | null;
  createdAt: string;
  productSlug?: string;
}

export const SocialProofPopup: React.FC = () => {
  const t = useTranslations("engagement.socialProof");
  const locale = useLocale();
  const { settings, activePopup, setActivePopup } = useEngagement();
  const [currentEvent, setCurrentEvent] = React.useState<SocialProofEvent | null>(null);
  const [events, setEvents] = React.useState<SocialProofEvent[]>([]);
  const [isVisible, setIsVisible] = React.useState(false);

  // Fetch social proof events
  React.useEffect(() => {
    if (!settings.socialProofEnabled) return;

    async function fetchEvents() {
      try {
        const response = await fetch("/api/engagement/social-proof");
        if (response.ok) {
          const data = await response.json();
          setEvents(data.events || []);
        }
      } catch (error) {
        console.error("Failed to fetch social proof events:", error);
      }
    }

    fetchEvents();
    // Refresh every 5 minutes
    const refreshInterval = setInterval(fetchEvents, 5 * 60 * 1000);
    return () => clearInterval(refreshInterval);
  }, [settings.socialProofEnabled]);

  // Show popups at random intervals
  React.useEffect(() => {
    if (!settings.socialProofEnabled || events.length === 0) return;

    let timeoutId: NodeJS.Timeout;
    let eventIndex = 0;

    const showNextPopup = () => {
      // Don't show if another popup is active
      if (activePopup && activePopup !== "social-proof") {
        timeoutId = setTimeout(showNextPopup, 5000);
        return;
      }

      const event = events[eventIndex % events.length];
      setCurrentEvent(event);
      setIsVisible(true);
      setActivePopup("social-proof");

      // Hide after display duration
      setTimeout(() => {
        setIsVisible(false);
        setActivePopup(null);
      }, (settings.socialProofDisplayDuration || 5) * 1000);

      eventIndex++;

      // Schedule next popup
      const minInterval = (settings.socialProofIntervalMin || 15) * 1000;
      const maxInterval = (settings.socialProofIntervalMax || 45) * 1000;
      const nextDelay = Math.random() * (maxInterval - minInterval) + minInterval;
      timeoutId = setTimeout(showNextPopup, nextDelay);
    };

    // Start showing after initial delay
    const initialDelay = Math.random() * 10000 + 5000;
    timeoutId = setTimeout(showNextPopup, initialDelay);

    return () => clearTimeout(timeoutId);
  }, [settings, events, activePopup, setActivePopup]);

  const handleClose = () => {
    setIsVisible(false);
    setActivePopup(null);
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return t("justNow");
    if (diffMins < 60) return t("minutesAgo", { count: diffMins });
    if (diffHours < 24) return t("hoursAgo", { count: diffHours });
    return t("daysAgo", { count: Math.floor(diffHours / 24) });
  };

  if (!settings.socialProofEnabled || !currentEvent) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, x: -20 }}
          animate={{ opacity: 1, y: 0, x: 0 }}
          exit={{ opacity: 0, y: 20, x: -20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="fixed bottom-4 start-4 z-50 max-w-sm"
        >
          <div className="bg-white rounded-lg shadow-lg border border-gray-100 p-4 flex items-start gap-3">
            {/* Product Image */}
            <div className="relative w-16 h-16 flex-shrink-0 bg-gray-100 rounded overflow-hidden">
              {currentEvent.productImage ? (
                <Image
                  src={currentEvent.productImage}
                  alt={currentEvent.productName}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ShoppingBag className="w-6 h-6 text-gray-400" />
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <button
                onClick={handleClose}
                className="absolute top-2 end-2 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label={t("close")}
              >
                <X className="w-4 h-4" />
              </button>

              <p className="text-sm font-medium text-gray-900 truncate pe-6">
                {currentEvent.customerName}
                {currentEvent.customerCity && (
                  <span className="text-gray-500 font-normal">
                    {" "}
                    {t("from")} {currentEvent.customerCity}
                  </span>
                )}
              </p>
              <p className="text-sm text-gray-600 mt-0.5">
                {t("justPurchased")}{" "}
                {currentEvent.productSlug ? (
                  <Link
                    href={`/product/${currentEvent.productSlug}`}
                    className="text-gold hover:underline font-medium"
                  >
                    {currentEvent.productName}
                  </Link>
                ) : (
                  <span className="font-medium">{currentEvent.productName}</span>
                )}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {formatTimeAgo(currentEvent.createdAt)}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
