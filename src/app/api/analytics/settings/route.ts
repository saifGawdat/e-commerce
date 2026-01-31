import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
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
      return NextResponse.json({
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
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Failed to fetch analytics settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics settings" },
      { status: 500 }
    );
  }
}
