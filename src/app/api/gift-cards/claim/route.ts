import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// POST - Claim gift card to user account
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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

    // Check if already owned by someone
    if (giftCard.ownerId) {
      if (giftCard.ownerId === session.user.id) {
        return NextResponse.json(
          { error: "You already own this gift card" },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: "This gift card has already been claimed" },
        { status: 400 }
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
      await prisma.giftCard.update({
        where: { id: giftCard.id },
        data: { status: "EXPIRED" },
      });

      return NextResponse.json(
        { error: "This gift card has expired" },
        { status: 400 }
      );
    }

    // Claim the gift card
    const updatedCard = await prisma.giftCard.update({
      where: { id: giftCard.id },
      data: { ownerId: session.user.id },
    });

    return NextResponse.json({
      success: true,
      message: "Gift card claimed successfully",
      giftCard: {
        code: updatedCard.code,
        balance: Number(updatedCard.currentBalance),
        expiresAt: updatedCard.expiresAt,
      },
    });
  } catch (error) {
    console.error("Error claiming gift card:", error);
    return NextResponse.json(
      { error: "Failed to claim gift card" },
      { status: 500 }
    );
  }
}
