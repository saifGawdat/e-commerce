export const dynamic = "force-dynamic";

import prisma from "@/lib/prisma";
import { SettingsForm } from "./settings-form";

async function getSettings() {
  let settings = await prisma.settings.findFirst();

  if (!settings) {
    settings = await prisma.settings.create({
      data: {
        siteName: "Femlura",
        tagline: "The Art of Elegance",
        whatsappEnabled: true,
        paymobEnabled: false,
        codEnabled: true,
        currency: "EGP",
        currencySymbol: "E£",
        freeShippingThreshold: 5000,
        reviewsEnabled: true,
        recentlyViewedEnabled: true,
        newsletterEnabled: true,
        flashSalesEnabled: true,
        blogEnabled: true,
      },
    });
  }

  return {
    id: settings.id,
    siteName: settings.siteName,
    tagline: settings.tagline || undefined,
    logoUrl: settings.logoUrl || undefined,
    // SEO Settings
    siteDescription: settings.siteDescription || undefined,
    siteKeywords: settings.siteKeywords || undefined,
    ogImage: settings.ogImage || undefined,
    twitterHandle: settings.twitterHandle || undefined,
    googleVerification: settings.googleVerification || undefined,
    // Payment Settings
    whatsappEnabled: settings.whatsappEnabled,
    whatsappNumber: settings.whatsappNumber || undefined,
    paymobEnabled: settings.paymobEnabled,
    paymobApiKey: settings.paymobApiKey || undefined,
    paymobIntegrationId: settings.paymobIntegrationId || undefined,
    paymobIframeId: settings.paymobIframeId || undefined,
    paymobHmacSecret: settings.paymobHmacSecret || undefined,
    codEnabled: settings.codEnabled,
    shippingFee: Number(settings.shippingFee),
    freeShippingThreshold: settings.freeShippingThreshold
      ? Number(settings.freeShippingThreshold)
      : null,
    currency: settings.currency,
    currencySymbol: settings.currencySymbol,
    instagramUrl: settings.instagramUrl || undefined,
    facebookUrl: settings.facebookUrl || undefined,
    tiktokUrl: settings.tiktokUrl || undefined,
    pinterestUrl: settings.pinterestUrl || undefined,
    contactEmail: settings.contactEmail || undefined,
    contactPhone: settings.contactPhone || undefined,
    address: settings.address || undefined,
    // Feature Toggles
    reviewsEnabled: settings.reviewsEnabled,
    recentlyViewedEnabled: settings.recentlyViewedEnabled,
    newsletterEnabled: settings.newsletterEnabled,
    flashSalesEnabled: settings.flashSalesEnabled,
    blogEnabled: settings.blogEnabled,
    // Loyalty Points
    loyaltyEnabled: settings.loyaltyEnabled,
    loyaltyPointsPerEgp: Number(settings.loyaltyPointsPerEgp),
    loyaltyRedemptionRate: Number(settings.loyaltyRedemptionRate),
    loyaltyMinRedemption: settings.loyaltyMinRedemption,
    loyaltyMaxRedemptionPct: settings.loyaltyMaxRedemptionPct,
    // Gift Cards
    giftCardsEnabled: settings.giftCardsEnabled,
    giftCardMinAmount: Number(settings.giftCardMinAmount),
    giftCardMaxAmount: Number(settings.giftCardMaxAmount),
    giftCardExpiryDays: settings.giftCardExpiryDays,
    // Wishlist Reminders
    wishlistRemindersEnabled: settings.wishlistRemindersEnabled,
    wishlistPriceDropThreshold: settings.wishlistPriceDropThreshold,
    // Email Service
    emailServiceEnabled: settings.emailServiceEnabled,
    resendApiKey: settings.resendApiKey || undefined,
    emailFromAddress: settings.emailFromAddress || undefined,
    emailFromName: settings.emailFromName || undefined,
    // Analytics
    googleAnalyticsEnabled: settings.googleAnalyticsEnabled,
    googleAnalyticsId: settings.googleAnalyticsId || undefined,
    facebookPixelEnabled: settings.facebookPixelEnabled,
    facebookPixelId: settings.facebookPixelId || undefined,
    tiktokPixelEnabled: settings.tiktokPixelEnabled,
    tiktokPixelId: settings.tiktokPixelId || undefined,
    snapchatPixelEnabled: settings.snapchatPixelEnabled,
    snapchatPixelId: settings.snapchatPixelId || undefined,
    googleTagManagerEnabled: settings.googleTagManagerEnabled,
    googleTagManagerId: settings.googleTagManagerId || undefined,
    // Engagement Features
    socialProofEnabled: settings.socialProofEnabled,
    socialProofDisplayDuration: settings.socialProofDisplayDuration,
    socialProofIntervalMin: settings.socialProofIntervalMin,
    socialProofIntervalMax: settings.socialProofIntervalMax,
    exitIntentEnabled: settings.exitIntentEnabled,
    exitIntentDiscountType: settings.exitIntentDiscountType,
    exitIntentDiscountValue: Number(settings.exitIntentDiscountValue),
    exitIntentCooldownHours: settings.exitIntentCooldownHours,
    exitIntentHeadlineEn: settings.exitIntentHeadlineEn || undefined,
    exitIntentHeadlineAr: settings.exitIntentHeadlineAr || undefined,
    liveVisitorsEnabled: settings.liveVisitorsEnabled,
    liveVisitorsMinFake: settings.liveVisitorsMinFake,
    liveVisitorsMaxFake: settings.liveVisitorsMaxFake,
    recommendationsEnabled: settings.recommendationsEnabled,
    recommendationsLimit: settings.recommendationsLimit,
    recommendationsType: settings.recommendationsType,
    whatsappUpdatesEnabled: settings.whatsappUpdatesEnabled,
    whatsappUpdateOnConfirm: settings.whatsappUpdateOnConfirm,
    whatsappUpdateOnShip: settings.whatsappUpdateOnShip,
    whatsappUpdateOnDeliver: settings.whatsappUpdateOnDeliver,
    spinWheelEnabled: settings.spinWheelEnabled,
    spinWheelTriggerDelay: settings.spinWheelTriggerDelay,
    spinWheelCooldownDays: settings.spinWheelCooldownDays,
    spinWheelCaptureField: settings.spinWheelCaptureField,
    stockAlertEnabled: settings.stockAlertEnabled,
    stockAlertThreshold: settings.stockAlertThreshold,
    stockAlertShowExact: settings.stockAlertShowExact,
  };
}

export default async function SettingsPage() {
  const settings = await getSettings();

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-heading">Settings</h1>
        <p className="text-gray-500 mt-1">
          Manage your store settings, payment methods, and more.
        </p>
      </div>

      <SettingsForm initialSettings={settings} />
    </div>
  );
}
