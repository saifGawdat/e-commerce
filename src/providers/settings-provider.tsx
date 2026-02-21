"use client";

import * as React from "react";

interface FeatureSettings {
  reviewsEnabled: boolean;
  recentlyViewedEnabled: boolean;
  newsletterEnabled: boolean;
  instagramFeedEnabled: boolean;
  flashSalesEnabled: boolean;
  blogEnabled: boolean;
}

interface SettingsContextType {
  settings: FeatureSettings;
  isLoading: boolean;
}

const defaultSettings: FeatureSettings = {
  reviewsEnabled: true,
  recentlyViewedEnabled: true,
  newsletterEnabled: true,
  instagramFeedEnabled: true,
  flashSalesEnabled: true,
  blogEnabled: true,
};

const SettingsContext = React.createContext<SettingsContextType>({
  settings: defaultSettings,
  isLoading: true,
});

export function SettingsProvider({
  children,
  initialSettings,
}: {
  children: React.ReactNode;
  initialSettings?: FeatureSettings;
}) {
  const [settings, setSettings] = React.useState<FeatureSettings>(
    initialSettings || defaultSettings
  );
  const [isLoading, setIsLoading] = React.useState(!initialSettings);

  React.useEffect(() => {
    // Only fetch if we don't have initial settings from server
    if (initialSettings) return;

    async function fetchSettings() {
      try {
        const response = await fetch("/api/settings");
        if (response.ok) {
          const data = await response.json();
          setSettings(data);
        }
      } catch (error) {
        console.error("Failed to fetch settings:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchSettings();
  }, [initialSettings]);

  return (
    <SettingsContext.Provider value={{ settings, isLoading }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useFeatureSettings() {
  const context = React.useContext(SettingsContext);
  if (!context) {
    throw new Error("useFeatureSettings must be used within a SettingsProvider");
  }
  return context;
}
