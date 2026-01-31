import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// POST - Validate gift card code and get balance
export async function POST(request: NextRequest) {
  try {
    const settings = await prisma.settings.findFirst();

    if (!settings?.giftCardsEnabled) {
      return NextResponse.json(
        { error: "Gift cards are disabled" },
        { status: 400 }
      );
    }

    const { code } = await request.json();

    if (!code) {
      return NextResponse.json(
        { error: "Gift card code is required" },
        { status: 400 }
      );
    }

    const giftCard = await prisma.giftCard.findUnique({
      where: { code: code.toUpperCase().trim() },
    });

    if (!giftCard) {
      return NextResponse.json(
        { error: "Invalid gift card code" },
        { status: 404 }
      );
    }

    // Check status
    if (giftCard.status === "DISABLED") {
      return NextResponse.json(
        { error: "This gift card has been disabled" },
        { status: 400 }
      );
    }

    if (giftCard.status === "EXPIRED") {
      return NextResponse.json(
        { error: "This gift card has expired" },
        { status: 400 }
      );
    }

    if (giftCard.status === "DEPLETED") {
      return NextResponse.json(
        { error: "This gift card has no remaining balance" },
        { status: 400 }
      );
    }

    // Check expiry
    if (giftCard.expiresAt && new Date(giftCard.expiresAt) < new Date()) {
      // Update status to expired
      await prisma.giftCard.update({
        where: { id: giftCard.id },
        data: { status: "EXPIRED" },
      });

      return NextResponse.json(
        { error: "This gift card has expired" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      valid: true,
      code: giftCard.code,
      balance: Number(giftCard.currentBalance),
      expiresAt: giftCard.expiresAt,
    });
  } catch (error) {
    console.error("Error validating gift card:", error);
    return NextResponse.json(
      { error: "Failed to validate gift card" },
      { status: 500 }
    );
  }
}
