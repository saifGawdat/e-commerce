"use client";

import * as React from "react";

interface EngagementSettings {
  // Social Proof
  socialProofEnabled: boolean;
  socialProofDisplayDuration: number;
  socialProofIntervalMin: number;
  socialProofIntervalMax: number;

  // Exit Intent
  exitIntentEnabled: boolean;
  exitIntentDiscountType: string;
  exitIntentDiscountValue: number;
  exitIntentCooldownHours: number;
  exitIntentHeadlineEn: string | null;
  exitIntentHeadlineAr: string | null;

  // Live Visitors
  liveVisitorsEnabled: boolean;
  liveVisitorsMinFake: number;
  liveVisitorsMaxFake: number;

  // Recommendations
  recommendationsEnabled: boolean;
  recommendationsLimit: number;
  recommendationsType: string;

  // WhatsApp Updates
  whatsappUpdatesEnabled: boolean;
  whatsappUpdateOnConfirm: boolean;
  whatsappUpdateOnShip: boolean;
  whatsappUpdateOnDeliver: boolean;

  // Spin Wheel
  spinWheelEnabled: boolean;
  spinWheelTriggerDelay: number;
  spinWheelCooldownDays: number;
  spinWheelPrizes: unknown;
  spinWheelCaptureField: string;

  // Stock Alert
  stockAlertEnabled: boolean;
  stockAlertThreshold: number;
  stockAlertShowExact: boolean;
}

type PopupType = "social-proof" | "exit-intent" | "spin-wheel" | null;

interface EngagementContextType {
  settings: EngagementSettings;
  isLoading: boolean;
  activePopup: PopupType;
  setActivePopup: (popup: PopupType) => void;
}

const defaultSettings: EngagementSettings = {
  socialProofEnabled: false,
  socialProofDisplayDuration: 5,
  socialProofIntervalMin: 15,
  socialProofIntervalMax: 45,
  exitIntentEnabled: false,
  exitIntentDiscountType: "PERCENTAGE",
  exitIntentDiscountValue: 10,
  exitIntentCooldownHours: 24,
  exitIntentHeadlineEn: null,
  exitIntentHeadlineAr: null,
  liveVisitorsEnabled: false,
  liveVisitorsMinFake: 3,
  liveVisitorsMaxFake: 12,
  recommendationsEnabled: false,
  recommendationsLimit: 4,
  recommendationsType: "purchase_history",
  whatsappUpdatesEnabled: false,
  whatsappUpdateOnConfirm: true,
  whatsappUpdateOnShip: true,
  whatsappUpdateOnDeliver: true,
  spinWheelEnabled: false,
  spinWheelTriggerDelay: 10,
  spinWheelCooldownDays: 7,
  spinWheelPrizes: null,
  spinWheelCaptureField: "email",
  stockAlertEnabled: false,
  stockAlertThreshold: 10,
  stockAlertShowExact: true,
};

const EngagementContext = React.createContext<EngagementContextType>({
  settings: defaultSettings,
  isLoading: true,
  activePopup: null,
  setActivePopup: () => {},
});

export function EngagementProvider({
  children,
  initialSettings,
}: {
  children: React.ReactNode;
  initialSettings?: Partial<EngagementSettings>;
}) {
  const [settings, setSettings] = React.useState<EngagementSettings>({
    ...defaultSettings,
    ...initialSettings,
  });
  const [isLoading, setIsLoading] = React.useState(!initialSettings);
  const [activePopup, setActivePopup] = React.useState<PopupType>(null);

  React.useEffect(() => {
    // Only fetch if we don't have initial settings from server
    if (initialSettings) return;

    async function fetchSettings() {
      try {
        const response = await fetch("/api/settings/engagement");
        if (response.ok) {
          const data = await response.json();
          setSettings((prev) => ({ ...prev, ...data }));
        }
      } catch (error) {
        console.error("Failed to fetch engagement settings:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchSettings();
  }, [initialSettings]);

  return (
    <EngagementContext.Provider
      value={{ settings, isLoading, activePopup, setActivePopup }}
    >
      {children}
    </EngagementContext.Provider>
  );
}

export function useEngagement() {
  const context = React.useContext(EngagementContext);
  if (!context) {
    throw new Error("useEngagement must be used within an EngagementProvider");
  }
  return context;
}
