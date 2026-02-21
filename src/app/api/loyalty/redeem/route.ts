import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// POST - Calculate redemption for checkout
export async function POST(request: NextRequest) {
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

    const { pointsToRedeem, orderSubtotal } = await request.json();

    if (!pointsToRedeem || pointsToRedeem < 0) {
      return NextResponse.json(
        { error: "Invalid points amount" },
        { status: 400 }
      );
    }

    // Get user points
    const userPoints = await prisma.userPoints.findUnique({
      where: { userId: session.user.id },
    });

    if (!userPoints) {
      return NextResponse.json(
        { error: "No points balance found" },
        { status: 400 }
      );
    }

    // Check minimum redemption
    if (pointsToRedeem < settings.loyaltyMinRedemption) {
      return NextResponse.json(
        {
          error: `Minimum redemption is ${settings.loyaltyMinRedemption} points`,
        },
        { status: 400 }
      );
    }

    // Check if user has enough points
    if (pointsToRedeem > userPoints.balance) {
      return NextResponse.json(
        { error: "Insufficient points balance" },
        { status: 400 }
      );
    }

    // Calculate discount value
    const redemptionRate = Number(settings.loyaltyRedemptionRate);
    const discountValue = pointsToRedeem * redemptionRate;

    // Check max redemption percentage
    const maxRedemptionPct = settings.loyaltyMaxRedemptionPct;
    const maxDiscount = (Number(orderSubtotal) * maxRedemptionPct) / 100;

    if (discountValue > maxDiscount) {
      const adjustedPoints = Math.floor(maxDiscount / redemptionRate);
      return NextResponse.json({
        valid: true,
        adjusted: true,
        originalPoints: pointsToRedeem,
        adjustedPoints,
        discountValue: adjustedPoints * redemptionRate,
        message: `Maximum redemption is ${maxRedemptionPct}% of order total`,
      });
    }

    return NextResponse.json({
      valid: true,
      adjusted: false,
      pointsToRedeem,
      discountValue,
      remainingBalance: userPoints.balance - pointsToRedeem,
    });
  } catch (error) {
    console.error("Error calculating redemption:", error);
    return NextResponse.json(
      { error: "Failed to calculate redemption" },
      { status: 500 }
    );
  }
}
