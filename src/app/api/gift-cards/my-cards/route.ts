import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - Get user's gift cards
export async function GET(request: NextRequest) {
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

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const [giftCards, total] = await Promise.all([
      prisma.giftCard.findMany({
        where: { ownerId: session.user.id },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          transactions: {
            orderBy: { createdAt: "desc" },
            take: 5,
          },
        },
      }),
      prisma.giftCard.count({
        where: { ownerId: session.user.id },
      }),
    ]);

    // Update expired cards
    const now = new Date();
    for (const card of giftCards) {
      if (
        card.status === "ACTIVE" &&
        card.expiresAt &&
        new Date(card.expiresAt) < now
      ) {
        await prisma.giftCard.update({
          where: { id: card.id },
          data: { status: "EXPIRED" },
        });
        card.status = "EXPIRED";
      }
    }

    return NextResponse.json({
      giftCards: giftCards.map((card) => ({
        id: card.id,
        code: card.code,
        currentBalance: Number(card.currentBalance),
        initialBalance: Number(card.initialBalance),
        status: card.status,
        expiresAt: card.expiresAt,
        senderName: card.senderName,
        personalMessage: card.personalMessage,
        createdAt: card.createdAt,
        recentTransactions: card.transactions.map((tx) => ({
          id: tx.id,
          type: tx.type,
          amount: Number(tx.amount),
          description: tx.description,
          createdAt: tx.createdAt,
        })),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching user gift cards:", error);
    return NextResponse.json(
      { error: "Failed to fetch gift cards" },
      { status: 500 }
    );
  }
}
