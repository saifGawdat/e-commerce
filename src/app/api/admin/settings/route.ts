import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, ...data } = body;

    const settings = await prisma.settings.update({
      where: { id },
      data: {
        siteName: data.siteName,
        tagline: data.tagline,
        logoUrl: data.logoUrl,
        // SEO Settings
        siteDescription: data.siteDescription,
        siteKeywords: data.siteKeywords,
        ogImage: data.ogImage,
        twitterHandle: data.twitterHandle,
        googleVerification: data.googleVerification,
        // Payment Settings
        whatsappEnabled: data.whatsappEnabled,
        whatsappNumber: data.whatsappNumber,
        paymobEnabled: data.paymobEnabled,
        paymobApiKey: data.paymobApiKey,
        paymobIntegrationId: data.paymobIntegrationId,
        paymobIframeId: data.paymobIframeId,
        paymobHmacSecret: data.paymobHmacSecret,
        codEnabled: data.codEnabled,
        shippingFee: data.shippingFee,
        freeShippingThreshold: data.freeShippingThreshold,
        currency: data.currency,
        currencySymbol: data.currencySymbol,
        instagramUrl: data.instagramUrl,
        facebookUrl: data.facebookUrl,
        tiktokUrl: data.tiktokUrl,
        pinterestUrl: data.pinterestUrl,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        address: data.address,
        // Feature Toggles
        reviewsEnabled: data.reviewsEnabled,
        recentlyViewedEnabled: data.recentlyViewedEnabled,
        newsletterEnabled: data.newsletterEnabled,
      },
    });

    return NextResponse.json({ success: true, settings });
  } catch (error) {
    console.error("Settings update error:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}
