"use client";

import { GoogleAnalytics } from "./google-analytics";
import { FacebookPixel } from "./facebook-pixel";
import { TikTokPixel } from "./tiktok-pixel";
import { SnapchatPixel } from "./snapchat-pixel";
import { GoogleTagManagerHead, GoogleTagManagerBody } from "./google-tag-manager";

export interface AnalyticsSettings {
  googleAnalyticsEnabled: boolean;
  googleAnalyticsId: string | null;
  facebookPixelEnabled: boolean;
  facebookPixelId: string | null;
  tiktokPixelEnabled: boolean;
  tiktokPixelId: string | null;
  snapchatPixelEnabled: boolean;
  snapchatPixelId: string | null;
  googleTagManagerEnabled: boolean;
  googleTagManagerId: string | null;
}

interface AnalyticsProps {
  settings: AnalyticsSettings;
}

export function Analytics({ settings }: AnalyticsProps) {
  return (
    <>
      {/* Google Analytics */}
      {settings.googleAnalyticsEnabled && settings.googleAnalyticsId && (
        <GoogleAnalytics measurementId={settings.googleAnalyticsId} />
      )}

      {/* Facebook Pixel */}
      {settings.facebookPixelEnabled && settings.facebookPixelId && (
        <FacebookPixel pixelId={settings.facebookPixelId} />
      )}

      {/* TikTok Pixel */}
      {settings.tiktokPixelEnabled && settings.tiktokPixelId && (
        <TikTokPixel pixelId={settings.tiktokPixelId} />
      )}

      {/* Snapchat Pixel */}
      {settings.snapchatPixelEnabled && settings.snapchatPixelId && (
        <SnapchatPixel pixelId={settings.snapchatPixelId} />
      )}

      {/* Google Tag Manager - Head Script */}
      {settings.googleTagManagerEnabled && settings.googleTagManagerId && (
        <GoogleTagManagerHead containerId={settings.googleTagManagerId} />
      )}
    </>
  );
}

export function AnalyticsBody({ settings }: AnalyticsProps) {
  return (
    <>
      {/* Google Tag Manager - Body NoScript */}
      {settings.googleTagManagerEnabled && settings.googleTagManagerId && (
        <GoogleTagManagerBody containerId={settings.googleTagManagerId} />
      )}
    </>
  );
}

export { GoogleAnalytics } from "./google-analytics";
export { FacebookPixel } from "./facebook-pixel";
export { TikTokPixel } from "./tiktok-pixel";
export { SnapchatPixel } from "./snapchat-pixel";
export { GoogleTagManagerHead, GoogleTagManagerBody } from "./google-tag-manager";
