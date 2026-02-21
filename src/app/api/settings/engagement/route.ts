import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const settings = await prisma.settings.findFirst({
      select: {
        // Social Proof
        socialProofEnabled: true,
        socialProofDisplayDuration: true,
        socialProofIntervalMin: true,
        socialProofIntervalMax: true,

        // Exit Intent
        exitIntentEnabled: true,
        exitIntentDiscountType: true,
        exitIntentDiscountValue: true,
        exitIntentCooldownHours: true,
        exitIntentHeadlineEn: true,
        exitIntentHeadlineAr: true,

        // Live Visitors
        liveVisitorsEnabled: true,
        liveVisitorsMinFake: true,
        liveVisitorsMaxFake: true,

        // Recommendations
        recommendationsEnabled: true,
        recommendationsLimit: true,
        recommendationsType: true,

        // WhatsApp Updates
        whatsappUpdatesEnabled: true,
        whatsappUpdateOnConfirm: true,
        whatsappUpdateOnShip: true,
        whatsappUpdateOnDeliver: true,

        // Spin Wheel
        spinWheelEnabled: true,
        spinWheelTriggerDelay: true,
        spinWheelCooldownDays: true,
        spinWheelPrizes: true,
        spinWheelCaptureField: true,

        // Stock Alert
        stockAlertEnabled: true,
        stockAlertThreshold: true,
        stockAlertShowExact: true,
      },
    });

    if (!settings) {
      return NextResponse.json({
        socialProofEnabled: false,
        exitIntentEnabled: false,
        liveVisitorsEnabled: false,
        recommendationsEnabled: false,
        whatsappUpdatesEnabled: false,
        spinWheelEnabled: false,
        stockAlertEnabled: false,
      });
    }

    return NextResponse.json({
      ...settings,
      exitIntentDiscountValue: settings.exitIntentDiscountValue
        ? Number(settings.exitIntentDiscountValue)
        : 10,
    });
  } catch (error) {
    console.error("Failed to fetch engagement settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}
