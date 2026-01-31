import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET - Public balance check (with code in query)
export async function GET(request: NextRequest) {
  try {
    const settings = await prisma.settings.findFirst();

    if (!settings?.giftCardsEnabled) {
      return NextResponse.json(
        { error: "Gift cards are disabled" },
        { status: 400 }
      );
    }

    const code = request.nextUrl.searchParams.get("code");

    if (!code) {
      return NextResponse.json(
        { error: "Gift card code is required" },
        { status: 400 }
      );
    }

    const giftCard = await prisma.giftCard.findUnique({
      where: { code: code.toUpperCase().trim() },
      select: {
        code: true,
        currentBalance: true,
        status: true,
        expiresAt: true,
      },
    });

    if (!giftCard) {
      return NextResponse.json(
        { error: "Invalid gift card code" },
        { status: 404 }
      );
    }

    // Check if expired
    const isExpired =
      giftCard.status === "EXPIRED" ||
      (giftCard.expiresAt && new Date(giftCard.expiresAt) < new Date());

    return NextResponse.json({
      code: giftCard.code,
      balance: Number(giftCard.currentBalance),
      status: isExpired ? "EXPIRED" : giftCard.status,
      expiresAt: giftCard.expiresAt,
    });
  } catch (error) {
    console.error("Error checking gift card balance:", error);
    return NextResponse.json(
      { error: "Failed to check balance" },
      { status: 500 }
    );
  }
}
