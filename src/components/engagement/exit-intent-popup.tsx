"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Gift, Loader2 } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { useEngagement } from "@/providers/engagement-provider";
import { useExitIntent } from "@/hooks/use-exit-intent";
import { Button } from "@/components/ui/button";
import { BoxedInput } from "@/components/ui/input";
import { toast } from "sonner";

const COOLDOWN_KEY = "femlura_exit_intent_shown";

export const ExitIntentPopup: React.FC = () => {
  const t = useTranslations("engagement.exitIntent");
  const locale = useLocale();
  const { settings, activePopup, setActivePopup } = useEngagement();
  const [isVisible, setIsVisible] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [couponCode, setCouponCode] = React.useState<string | null>(null);
  const [hasTriggered, setHasTriggered] = React.useState(false);

  // Check cooldown on mount
  React.useEffect(() => {
    if (!settings.exitIntentEnabled) return;

    const lastShown = localStorage.getItem(COOLDOWN_KEY);
    if (lastShown) {
      const cooldownMs = (settings.exitIntentCooldownHours || 24) * 60 * 60 * 1000;
      const elapsed = Date.now() - parseInt(lastShown, 10);
      if (elapsed < cooldownMs) {
        setHasTriggered(true);
      }
    }
  }, [settings.exitIntentEnabled, settings.exitIntentCooldownHours]);

  const handleExitIntent = React.useCallback(() => {
    if (!settings.exitIntentEnabled || hasTriggered || activePopup) return;

    setIsVisible(true);
    setActivePopup("exit-intent");
    setHasTriggered(true);
    localStorage.setItem(COOLDOWN_KEY, Date.now().toString());
  }, [settings.exitIntentEnabled, hasTriggered, activePopup, setActivePopup]);

  useExitIntent(handleExitIntent, settings.exitIntentEnabled && !hasTriggered);

  const handleClose = () => {
    setIsVisible(false);
    setActivePopup(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/engagement/exit-intent/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          discountType: settings.exitIntentDiscountType,
          discountValue: settings.exitIntentDiscountValue,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setCouponCode(data.couponCode);
        toast.success(t("success"));
      } else {
        toast.error(t("error"));
      }
    } catch (error) {
      toast.error(t("error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const headline = locale === "ar"
    ? settings.exitIntentHeadlineAr || t("defaultHeadline")
    : settings.exitIntentHeadlineEn || t("defaultHeadline");

  const discountText = settings.exitIntentDiscountType === "PERCENTAGE"
    ? `${settings.exitIntentDiscountValue}%`
    : `E${settings.exitIntentDiscountValue}`;

  if (!settings.exitIntentEnabled) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3 }}
            className="relative bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden"
          >
            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute top-4 end-4 text-gray-400 hover:text-gray-600 transition-colors z-10"
              aria-label={t("close")}
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header with gradient */}
            <div className="bg-gradient-to-r from-gold/20 to-gold/10 px-6 py-8 text-center">
              <div className="w-16 h-16 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Gift className="w-8 h-8 text-gold" />
              </div>
              <h2 className="text-xl font-heading font-medium text-gray-900">
                {headline}
              </h2>
            </div>

            {/* Content */}
            <div className="px-6 py-6">
              {!couponCode ? (
                <>
                  <p className="text-center text-gray-600 mb-4">
                    {t("description", { discount: discountText })}
                  </p>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <BoxedInput
                      type="email"
                      placeholder={t("emailPlaceholder")}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 me-2 animate-spin" />
                          {t("submitting")}
                        </>
                      ) : (
                        t("getDiscount")
                      )}
                    </Button>
                  </form>

                  <p className="text-xs text-gray-400 text-center mt-4">
                    {t("disclaimer")}
                  </p>
                </>
              ) : (
                <div className="text-center">
                  <p className="text-gray-600 mb-4">{t("couponReady")}</p>
                  <div className="bg-gray-50 border-2 border-dashed border-gold rounded-lg p-4 mb-4">
                    <p className="text-2xl font-mono font-bold text-gold">
                      {couponCode}
                    </p>
                  </div>
                  <p className="text-sm text-gray-500 mb-4">
                    {t("couponInstruction")}
                  </p>
                  <Button onClick={handleClose} className="w-full">
                    {t("continueShopping")}
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
