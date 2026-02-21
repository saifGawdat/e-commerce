import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { id, ...data } = body;

    // Build update data object with only provided fields
    const updateData: Record<string, any> = {};

    // Site Settings
    if (data.siteName !== undefined) updateData.siteName = data.siteName;
    if (data.tagline !== undefined) updateData.tagline = data.tagline;
    if (data.logoUrl !== undefined) updateData.logoUrl = data.logoUrl;

    // SEO Settings
    if (data.siteDescription !== undefined) updateData.siteDescription = data.siteDescription;
    if (data.siteKeywords !== undefined) updateData.siteKeywords = data.siteKeywords;
    if (data.ogImage !== undefined) updateData.ogImage = data.ogImage;
    if (data.twitterHandle !== undefined) updateData.twitterHandle = data.twitterHandle;
    if (data.googleVerification !== undefined) updateData.googleVerification = data.googleVerification;

    // Payment Settings
    if (data.whatsappEnabled !== undefined) updateData.whatsappEnabled = data.whatsappEnabled;
    if (data.whatsappNumber !== undefined) updateData.whatsappNumber = data.whatsappNumber;
    if (data.paymobEnabled !== undefined) updateData.paymobEnabled = data.paymobEnabled;
    if (data.paymobApiKey !== undefined) updateData.paymobApiKey = data.paymobApiKey;
    if (data.paymobIntegrationId !== undefined) updateData.paymobIntegrationId = data.paymobIntegrationId;
    if (data.paymobIframeId !== undefined) updateData.paymobIframeId = data.paymobIframeId;
    if (data.paymobHmacSecret !== undefined) updateData.paymobHmacSecret = data.paymobHmacSecret;
    if (data.codEnabled !== undefined) updateData.codEnabled = data.codEnabled;

    // Shipping & Currency
    if (data.shippingFee !== undefined) updateData.shippingFee = data.shippingFee;
    if (data.freeShippingThreshold !== undefined) updateData.freeShippingThreshold = data.freeShippingThreshold;
    if (data.currency !== undefined) updateData.currency = data.currency;
    if (data.currencySymbol !== undefined) updateData.currencySymbol = data.currencySymbol;

    // Social Links
    if (data.instagramUrl !== undefined) updateData.instagramUrl = data.instagramUrl;
    if (data.facebookUrl !== undefined) updateData.facebookUrl = data.facebookUrl;
    if (data.tiktokUrl !== undefined) updateData.tiktokUrl = data.tiktokUrl;
    if (data.pinterestUrl !== undefined) updateData.pinterestUrl = data.pinterestUrl;

    // Contact
    if (data.contactEmail !== undefined) updateData.contactEmail = data.contactEmail;
    if (data.contactPhone !== undefined) updateData.contactPhone = data.contactPhone;
    if (data.address !== undefined) updateData.address = data.address;

    // Feature Toggles
    if (data.reviewsEnabled !== undefined) updateData.reviewsEnabled = data.reviewsEnabled;
    if (data.recentlyViewedEnabled !== undefined) updateData.recentlyViewedEnabled = data.recentlyViewedEnabled;
    if (data.newsletterEnabled !== undefined) updateData.newsletterEnabled = data.newsletterEnabled;
    if (data.instagramFeedEnabled !== undefined) updateData.instagramFeedEnabled = data.instagramFeedEnabled;
    if (data.instagramHandle !== undefined) updateData.instagramHandle = data.instagramHandle;
    if (data.flashSalesEnabled !== undefined) updateData.flashSalesEnabled = data.flashSalesEnabled;
    if (data.blogEnabled !== undefined) updateData.blogEnabled = data.blogEnabled;

    // Loyalty Points
    if (data.loyaltyEnabled !== undefined) updateData.loyaltyEnabled = data.loyaltyEnabled;
    if (data.loyaltyPointsPerEgp !== undefined) updateData.loyaltyPointsPerEgp = data.loyaltyPointsPerEgp;
    if (data.loyaltyRedemptionRate !== undefined) updateData.loyaltyRedemptionRate = data.loyaltyRedemptionRate;
    if (data.loyaltyMinRedemption !== undefined) updateData.loyaltyMinRedemption = data.loyaltyMinRedemption;
    if (data.loyaltyMaxRedemptionPct !== undefined) updateData.loyaltyMaxRedemptionPct = data.loyaltyMaxRedemptionPct;

    // Gift Cards
    if (data.giftCardsEnabled !== undefined) updateData.giftCardsEnabled = data.giftCardsEnabled;
    if (data.giftCardMinAmount !== undefined) updateData.giftCardMinAmount = data.giftCardMinAmount;
    if (data.giftCardMaxAmount !== undefined) updateData.giftCardMaxAmount = data.giftCardMaxAmount;
    if (data.giftCardExpiryDays !== undefined) updateData.giftCardExpiryDays = data.giftCardExpiryDays;

    // Wishlist Reminders
    if (data.wishlistRemindersEnabled !== undefined) updateData.wishlistRemindersEnabled = data.wishlistRemindersEnabled;
    if (data.wishlistPriceDropThreshold !== undefined) updateData.wishlistPriceDropThreshold = data.wishlistPriceDropThreshold;

    // Email Service
    if (data.emailServiceEnabled !== undefined) updateData.emailServiceEnabled = data.emailServiceEnabled;
    if (data.resendApiKey !== undefined) updateData.resendApiKey = data.resendApiKey;
    if (data.emailFromAddress !== undefined) updateData.emailFromAddress = data.emailFromAddress;
    if (data.emailFromName !== undefined) updateData.emailFromName = data.emailFromName;

    // Analytics Settings
    if (data.googleAnalyticsEnabled !== undefined) updateData.googleAnalyticsEnabled = data.googleAnalyticsEnabled;
    if (data.googleAnalyticsId !== undefined) updateData.googleAnalyticsId = data.googleAnalyticsId;
    if (data.facebookPixelEnabled !== undefined) updateData.facebookPixelEnabled = data.facebookPixelEnabled;
    if (data.facebookPixelId !== undefined) updateData.facebookPixelId = data.facebookPixelId;
    if (data.tiktokPixelEnabled !== undefined) updateData.tiktokPixelEnabled = data.tiktokPixelEnabled;
    if (data.tiktokPixelId !== undefined) updateData.tiktokPixelId = data.tiktokPixelId;
    if (data.snapchatPixelEnabled !== undefined) updateData.snapchatPixelEnabled = data.snapchatPixelEnabled;
    if (data.snapchatPixelId !== undefined) updateData.snapchatPixelId = data.snapchatPixelId;
    if (data.googleTagManagerEnabled !== undefined) updateData.googleTagManagerEnabled = data.googleTagManagerEnabled;
    if (data.googleTagManagerId !== undefined) updateData.googleTagManagerId = data.googleTagManagerId;

    // Engagement Features
    // Social Proof
    if (data.socialProofEnabled !== undefined) updateData.socialProofEnabled = data.socialProofEnabled;
    if (data.socialProofDisplayDuration !== undefined) updateData.socialProofDisplayDuration = data.socialProofDisplayDuration;
    if (data.socialProofIntervalMin !== undefined) updateData.socialProofIntervalMin = data.socialProofIntervalMin;
    if (data.socialProofIntervalMax !== undefined) updateData.socialProofIntervalMax = data.socialProofIntervalMax;

    // Exit Intent
    if (data.exitIntentEnabled !== undefined) updateData.exitIntentEnabled = data.exitIntentEnabled;
    if (data.exitIntentDiscountType !== undefined) updateData.exitIntentDiscountType = data.exitIntentDiscountType;
    if (data.exitIntentDiscountValue !== undefined) updateData.exitIntentDiscountValue = data.exitIntentDiscountValue;
    if (data.exitIntentCooldownHours !== undefined) updateData.exitIntentCooldownHours = data.exitIntentCooldownHours;
    if (data.exitIntentHeadlineEn !== undefined) updateData.exitIntentHeadlineEn = data.exitIntentHeadlineEn;
    if (data.exitIntentHeadlineAr !== undefined) updateData.exitIntentHeadlineAr = data.exitIntentHeadlineAr;

    // Live Visitors
    if (data.liveVisitorsEnabled !== undefined) updateData.liveVisitorsEnabled = data.liveVisitorsEnabled;
    if (data.liveVisitorsMinFake !== undefined) updateData.liveVisitorsMinFake = data.liveVisitorsMinFake;
    if (data.liveVisitorsMaxFake !== undefined) updateData.liveVisitorsMaxFake = data.liveVisitorsMaxFake;

    // Recommendations
    if (data.recommendationsEnabled !== undefined) updateData.recommendationsEnabled = data.recommendationsEnabled;
    if (data.recommendationsLimit !== undefined) updateData.recommendationsLimit = data.recommendationsLimit;
    if (data.recommendationsType !== undefined) updateData.recommendationsType = data.recommendationsType;

    // WhatsApp Updates
    if (data.whatsappUpdatesEnabled !== undefined) updateData.whatsappUpdatesEnabled = data.whatsappUpdatesEnabled;
    if (data.whatsappUpdateOnConfirm !== undefined) updateData.whatsappUpdateOnConfirm = data.whatsappUpdateOnConfirm;
    if (data.whatsappUpdateOnShip !== undefined) updateData.whatsappUpdateOnShip = data.whatsappUpdateOnShip;
    if (data.whatsappUpdateOnDeliver !== undefined) updateData.whatsappUpdateOnDeliver = data.whatsappUpdateOnDeliver;

    // Spin Wheel
    if (data.spinWheelEnabled !== undefined) updateData.spinWheelEnabled = data.spinWheelEnabled;
    if (data.spinWheelTriggerDelay !== undefined) updateData.spinWheelTriggerDelay = data.spinWheelTriggerDelay;
    if (data.spinWheelCooldownDays !== undefined) updateData.spinWheelCooldownDays = data.spinWheelCooldownDays;
    if (data.spinWheelPrizes !== undefined) updateData.spinWheelPrizes = data.spinWheelPrizes;
    if (data.spinWheelCaptureField !== undefined) updateData.spinWheelCaptureField = data.spinWheelCaptureField;

    // Stock Alert
    if (data.stockAlertEnabled !== undefined) updateData.stockAlertEnabled = data.stockAlertEnabled;
    if (data.stockAlertThreshold !== undefined) updateData.stockAlertThreshold = data.stockAlertThreshold;
    if (data.stockAlertShowExact !== undefined) updateData.stockAlertShowExact = data.stockAlertShowExact;

    const settings = await prisma.settings.update({
      where: { id },
      data: updateData,
    });

    // Mask sensitive fields in response
    const safeSettings = { ...settings } as Record<string, unknown>;
    const sensitiveFields = ["paymobApiKey", "paymobHmacSecret", "resendApiKey"];
    for (const field of sensitiveFields) {
      if (safeSettings[field] && typeof safeSettings[field] === "string") {
        const val = safeSettings[field] as string;
        safeSettings[field] = val.length > 8
          ? val.slice(0, 4) + "****" + val.slice(-4)
          : "****";
      }
    }

    return NextResponse.json({ success: true, settings: safeSettings });
  } catch (error) {
    console.error("Settings update error:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}
