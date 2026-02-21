import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const { productId } = await params;

    if (!productId) {
      return NextResponse.json(
        { error: "productId is required" },
        { status: 400 }
      );
    }

    // Get settings for fake visitor boost
    const settings = await prisma.settings.findFirst({
      select: {
        liveVisitorsEnabled: true,
        liveVisitorsMinFake: true,
        liveVisitorsMaxFake: true,
      },
    });

    if (!settings?.liveVisitorsEnabled) {
      return NextResponse.json({ count: 0 });
    }

    // Count active visitors (seen in last 2 minutes)
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);

    const realVisitors = await prisma.productVisitorSession.count({
      where: {
        productId,
        lastSeen: {
          gte: twoMinutesAgo,
        },
      },
    });

    // Add fake boost
    const minFake = settings.liveVisitorsMinFake || 3;
    const maxFake = settings.liveVisitorsMaxFake || 12;
    const fakeBoost = Math.floor(Math.random() * (maxFake - minFake + 1)) + minFake;

    const totalCount = realVisitors + fakeBoost;

    return NextResponse.json({ count: totalCount });
  } catch (error) {
    console.error("Visitor count error:", error);
    return NextResponse.json(
      { error: "Failed to get visitor count" },
      { status: 500 }
    );
  }
}
