import { cache } from "react";
import prisma from "@/lib/prisma";
import type { AnalyticsSettings } from "@/components/analytics";

const defaultAnalyticsSettings: AnalyticsSettings = {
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

export const getAnalyticsSettings = cache(async (): Promise<AnalyticsSettings> => {
  try {
    const settings = await prisma.settings.findFirst({
      select: {
        googleAnalyticsEnabled: true,
        googleAnalyticsId: true,
        facebookPixelEnabled: true,
        facebookPixelId: true,
        tiktokPixelEnabled: true,
        tiktokPixelId: true,
        snapchatPixelEnabled: true,
        snapchatPixelId: true,
        googleTagManagerEnabled: true,
        googleTagManagerId: true,
      },
    });

    if (!settings) {
      return defaultAnalyticsSettings;
    }

    return {
      googleAnalyticsEnabled: settings.googleAnalyticsEnabled,
      googleAnalyticsId: settings.googleAnalyticsId,
      facebookPixelEnabled: settings.facebookPixelEnabled,
      facebookPixelId: settings.facebookPixelId,
      tiktokPixelEnabled: settings.tiktokPixelEnabled,
      tiktokPixelId: settings.tiktokPixelId,
      snapchatPixelEnabled: settings.snapchatPixelEnabled,
      snapchatPixelId: settings.snapchatPixelId,
      googleTagManagerEnabled: settings.googleTagManagerEnabled,
      googleTagManagerId: settings.googleTagManagerId,
    };
  } catch (error) {
    console.error("Error fetching analytics settings:", error);
    return defaultAnalyticsSettings;
  }
});
