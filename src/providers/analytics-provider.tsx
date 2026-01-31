"use client";

import * as React from "react";
import { Analytics, AnalyticsBody, type AnalyticsSettings } from "@/components/analytics";

interface AnalyticsProviderProps {
  children: React.ReactNode;
  initialSettings?: AnalyticsSettings | null;
}

const defaultSettings: AnalyticsSettings = {
  googleAnalyticsEnabled: false,
  googleAnalyticsId: null,
  facebookPixelEnabled: false,
  facebookPixelId: null,
  tiktokPixelEnabled: false,
  tiktokPixelId: null,
  snapchatPixelEnabled: false,
  snapchatPixelId: null,
  googleTagManagerEnabled: false,
  googleTagManagerId: null,
};

const AnalyticsContext = React.createContext<AnalyticsSettings>(defaultSettings);

export function useAnalytics() {
  return React.useContext(AnalyticsContext);
}

export function AnalyticsProvider({
  children,
  initialSettings,
}: AnalyticsProviderProps) {
  const [settings, setSettings] = React.useState<AnalyticsSettings>(
    initialSettings || defaultSettings
  );

  // Fetch settings if not provided initially
  React.useEffect(() => {
    if (!initialSettings) {
      fetch("/api/analytics/settings")
        .then((res) => res.json())
        .then((data) => {
          if (!data.error) {
            setSettings(data);
          }
        })
        .catch(console.error);
    }
  }, [initialSettings]);

  return (
    <AnalyticsContext.Provider value={settings}>
      <Analytics settings={settings} />
      {children}
      <AnalyticsBody settings={settings} />
    </AnalyticsContext.Provider>
  );
}
