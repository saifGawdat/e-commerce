import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Public endpoint to fetch Instagram feed data
export async function GET() {
  try {
    const [settings, images] = await Promise.all([
      prisma.settings.findFirst({
        select: {
          instagramFeedEnabled: true,
          instagramHandle: true,
          instagramUrl: true,
        },
      }),
      prisma.instagramImage.findMany({
        orderBy: { order: "asc" },
        take: 6, // Limit to 6 images
      }),
    ]);

    return NextResponse.json({
      enabled: settings?.instagramFeedEnabled ?? true,
      handle: settings?.instagramHandle ?? "@femlura",
      url: settings?.instagramUrl ?? "https://instagram.com/femlura",
      images: images.map((img) => img.url),
    });
  } catch (error) {
    console.error("Error fetching Instagram feed:", error);
    return NextResponse.json({
      enabled: false,
      handle: "@femlura",
      url: "https://instagram.com/femlura",
      images: [],
    });
  }
}
