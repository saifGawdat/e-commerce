import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET user's points balance
export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const settings = await prisma.settings.findFirst();

    if (!settings?.loyaltyEnabled) {
      return NextResponse.json(
        { error: "Loyalty program is disabled" },
        { status: 400 }
      );
    }

    // Get or create user points
    let userPoints = await prisma.userPoints.findUnique({
      where: { userId: session.user.id },
    });

    if (!userPoints) {
      userPoints = await prisma.userPoints.create({
        data: {
          userId: session.user.id,
          balance: 0,
          lifetimeEarned: 0,
          lifetimeSpent: 0,
        },
      });
    }

    // Calculate redemption value
    const redemptionRate = Number(settings.loyaltyRedemptionRate);
    const redemptionValue = userPoints.balance * redemptionRate;

    return NextResponse.json({
      balance: userPoints.balance,
      lifetimeEarned: userPoints.lifetimeEarned,
      lifetimeSpent: userPoints.lifetimeSpent,
      redemptionValue,
      redemptionRate,
      minRedemption: settings.loyaltyMinRedemption,
      maxRedemptionPct: settings.loyaltyMaxRedemptionPct,
    });
  } catch (error) {
    console.error("Error fetching points balance:", error);
    return NextResponse.json(
      { error: "Failed to fetch points balance" },
      { status: 500 }
    );
  }
}
