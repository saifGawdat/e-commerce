import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Public endpoint to get feature settings
export async function GET() {
  try {
    const settings = await prisma.settings.findFirst({
      select: {
        reviewsEnabled: true,
        recentlyViewedEnabled: true,
        newsletterEnabled: true,
        instagramFeedEnabled: true,
        flashSalesEnabled: true,
        blogEnabled: true,
      },
    });

    if (!settings) {
      // Return defaults if no settings found
      return NextResponse.json({
        reviewsEnabled: true,
        recentlyViewedEnabled: true,
        newsletterEnabled: true,
        instagramFeedEnabled: true,
        flashSalesEnabled: true,
        blogEnabled: true,
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error fetching settings:", error);
    // Return defaults on error
    return NextResponse.json({
      reviewsEnabled: true,
      recentlyViewedEnabled: true,
      newsletterEnabled: true,
      instagramFeedEnabled: true,
      flashSalesEnabled: true,
      blogEnabled: true,
    });
  }
}
