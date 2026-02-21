"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Gift, Loader2, PartyPopper } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { useEngagement } from "@/providers/engagement-provider";
import { SpinWheel } from "./spin-wheel";
import { Button } from "@/components/ui/button";
import { BoxedInput } from "@/components/ui/input";
import { toast } from "sonner";

const COOLDOWN_KEY = "femlura_spin_wheel_timestamp";

interface Prize {
  label: string;
  value: string;
  color: string;
  probability: number;
}

const DEFAULT_PRIZES: Prize[] = [
  { label: "10% OFF", value: "10", color: "#C5A572", probability: 30 },
  { label: "5% OFF", value: "5", color: "#2D2D2D", probability: 35 },
  { label: "15% OFF", value: "15", color: "#8B7355", probability: 15 },
  { label: "FREE SHIP", value: "free_shipping", color: "#4A4A4A", probability: 10 },
  { label: "20% OFF", value: "20", color: "#9B8B7A", probability: 7 },
  { label: "TRY AGAIN", value: "none", color: "#363636", probability: 3 },
];

export const SpinWheelPopup: React.FC = () => {
  const t = useTranslations("engagement.spinWheel");
  const locale = useLocale();
  const { settings, activePopup, setActivePopup } = useEngagement();
  const [isVisible, setIsVisible] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [hasSubmittedInfo, setHasSubmittedInfo] = React.useState(false);
  const [isSpinning, setIsSpinning] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [winningIndex, setWinningIndex] = React.useState<number | null>(null);
  const [wonPrize, setWonPrize] = React.useState<Prize | null>(null);
  const [couponCode, setCouponCode] = React.useState<string | null>(null);
  const [prizes, setPrizes] = React.useState<Prize[]>(DEFAULT_PRIZES);

  const captureField = settings.spinWheelCaptureField || "email";
  const showEmail = captureField === "email" || captureField === "both";
  const showPhone = captureField === "phone" || captureField === "both";

  // Check cooldown and trigger popup
  React.useEffect(() => {
    if (!settings.spinWheelEnabled) return;

    // Parse prizes from settings
    if (settings.spinWheelPrizes) {
      try {
        const parsedPrizes = typeof settings.spinWheelPrizes === 'string'
          ? JSON.parse(settings.spinWheelPrizes)
          : settings.spinWheelPrizes;
        if (Array.isArray(parsedPrizes) && parsedPrizes.length > 0) {
          setPrizes(parsedPrizes);
        }
      } catch (e) {
        console.error("Failed to parse spin wheel prizes:", e);
      }
    }

    const lastSpun = localStorage.getItem(COOLDOWN_KEY);
    if (lastSpun) {
      const cooldownMs = (settings.spinWheelCooldownDays || 7) * 24 * 60 * 60 * 1000;
      const elapsed = Date.now() - parseInt(lastSpun, 10);
      if (elapsed < cooldownMs) {
        return; // Still in cooldown
      }
    }

    // Trigger after delay
    const delay = (settings.spinWheelTriggerDelay || 10) * 1000;
    const timeout = setTimeout(() => {
      if (!activePopup) {
        setIsVisible(true);
        setActivePopup("spin-wheel");
      }
    }, delay);

    return () => clearTimeout(timeout);
  }, [settings, activePopup, setActivePopup]);

  const handleClose = () => {
    setIsVisible(false);
    setActivePopup(null);
    // Set cooldown even if they didn't spin
    localStorage.setItem(COOLDOWN_KEY, Date.now().toString());
  };

  const handleInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (showEmail && !email) return;
    if (showPhone && !phone) return;

    setIsSubmitting(true);

    try {
      // Check eligibility
      const response = await fetch("/api/engagement/spin-wheel/eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(showEmail && email ? { email } : {}),
          ...(showPhone && phone ? { phone } : {}),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        toast.error(data.error || t("notEligible"));
        return;
      }

      setHasSubmittedInfo(true);
    } catch (error) {
      toast.error(t("error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSpin = async () => {
    if (isSpinning) return;

    setIsSpinning(true);

    try {
      const response = await fetch("/api/engagement/spin-wheel/spin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(showEmail && email ? { email } : {}),
          ...(showPhone && phone ? { phone } : {}),
          prizes,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setWinningIndex(data.winningIndex);
        setCouponCode(data.couponCode);
      } else {
        setIsSpinning(false);
        toast.error(t("spinError"));
      }
    } catch (error) {
      setIsSpinning(false);
      toast.error(t("spinError"));
    }
  };

  const handleSpinEnd = (prize: Prize) => {
    setWonPrize(prize);
    localStorage.setItem(COOLDOWN_KEY, Date.now().toString());
  };

  if (!settings.spinWheelEnabled) return null;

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
            className="absolute inset-0 bg-black/70"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3 }}
            className="relative bg-gradient-to-b from-gray-900 to-black rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
          >
            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute top-4 end-4 text-gray-400 hover:text-white transition-colors z-10"
              aria-label={t("close")}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-6 text-center">
              {!hasSubmittedInfo ? (
                <>
                  {/* Info capture step */}
                  <div className="mb-6">
                    <Gift className="w-12 h-12 text-gold mx-auto mb-4" />
                    <h2 className="text-2xl font-heading text-white mb-2">
                      {t("title")}
                    </h2>
                    <p className="text-gray-400">
                      {showEmail && showPhone
                        ? t("subtitleBoth")
                        : showPhone
                          ? t("subtitlePhone")
                          : t("subtitle")}
                    </p>
                  </div>

                  <form onSubmit={handleInfoSubmit} className="space-y-4">
                    {showEmail && (
                      <BoxedInput
                        type="email"
                        placeholder={t("emailPlaceholder")}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="bg-white/10 border-white/20 text-white placeholder:text-gray-500"
                      />
                    )}
                    {showPhone && (
                      <BoxedInput
                        type="tel"
                        placeholder={t("phonePlaceholder")}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        className="bg-white/10 border-white/20 text-white placeholder:text-gray-500"
                      />
                    )}
                    <Button
                      type="submit"
                      className="w-full bg-gold hover:bg-gold/90"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 me-2 animate-spin" />
                          {t("checking")}
                        </>
                      ) : (
                        t("tryLuck")
                      )}
                    </Button>
                  </form>
                </>
              ) : !wonPrize ? (
                <>
                  {/* Spin step */}
                  <h2 className="text-xl font-heading text-white mb-6">
                    {t("spinToWin")}
                  </h2>

                  <div className="my-6">
                    <SpinWheel
                      prizes={prizes}
                      onSpinEnd={handleSpinEnd}
                      isSpinning={isSpinning}
                      setIsSpinning={setIsSpinning}
                      winningIndex={winningIndex}
                    />
                  </div>

                  <Button
                    onClick={handleSpin}
                    disabled={isSpinning}
                    className="bg-gold hover:bg-gold/90 text-lg px-8"
                  >
                    {isSpinning ? t("spinning") : t("spinNow")}
                  </Button>
                </>
              ) : (
                <>
                  {/* Prize reveal step */}
                  <div className="py-6">
                    <PartyPopper className="w-16 h-16 text-gold mx-auto mb-4" />
                    <h2 className="text-2xl font-heading text-white mb-2">
                      {wonPrize.value === "none" ? t("tryAgainTitle") : t("congratulations")}
                    </h2>
                    <p className="text-xl text-gold font-bold mb-4">
                      {wonPrize.value === "none"
                        ? t("noLuckMessage")
                        : t("youWon", { prize: wonPrize.label })}
                    </p>

                    {couponCode && wonPrize.value !== "none" && (
                      <div className="bg-white/10 border-2 border-dashed border-gold rounded-lg p-4 mb-6">
                        <p className="text-sm text-gray-400 mb-1">{t("yourCode")}</p>
                        <p className="text-2xl font-mono font-bold text-gold">
                          {couponCode}
                        </p>
                      </div>
                    )}

                    <Button onClick={handleClose} variant="outline" className="border-white/20 text-white hover:bg-white/10">
                      {t("continueShopping")}
                    </Button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
