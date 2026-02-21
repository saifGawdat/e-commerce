import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { nanoid } from "nanoid";

// Generate a unique gift card code
function generateGiftCardCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Removed confusing chars
  let code = "";
  for (let i = 0; i < 16; i++) {
    if (i > 0 && i % 4 === 0) code += "-";
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// GET all gift cards (admin)
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status");
    const search = searchParams.get("search") || "";
    const skip = (page - 1) * limit;

    const where: any = {};

    if (status && status !== "all") {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { code: { contains: search.toUpperCase() } },
        { recipientEmail: { contains: search } },
        { recipientName: { contains: search } },
      ];
    }

    const [giftCards, total, stats] = await Promise.all([
      prisma.giftCard.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          purchasedBy: {
            select: { name: true, email: true },
          },
          owner: {
            select: { name: true, email: true },
          },
        },
      }),
      prisma.giftCard.count({ where }),
      prisma.giftCard.aggregate({
        _sum: {
          initialBalance: true,
          currentBalance: true,
        },
        _count: true,
      }),
    ]);

    // Count by status
    const [activeCount, depletedCount, expiredCount, disabledCount] =
      await Promise.all([
        prisma.giftCard.count({ where: { status: "ACTIVE" } }),
        prisma.giftCard.count({ where: { status: "DEPLETED" } }),
        prisma.giftCard.count({ where: { status: "EXPIRED" } }),
        prisma.giftCard.count({ where: { status: "DISABLED" } }),
      ]);

    return NextResponse.json({
      giftCards: giftCards.map((card) => ({
        ...card,
        initialBalance: Number(card.initialBalance),
        currentBalance: Number(card.currentBalance),
      })),
      stats: {
        totalCards: stats._count,
        totalIssued: Number(stats._sum.initialBalance) || 0,
        totalOutstanding: Number(stats._sum.currentBalance) || 0,
        activeCount,
        depletedCount,
        expiredCount,
        disabledCount,
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching gift cards:", error);
    return NextResponse.json(
      { error: "Failed to fetch gift cards" },
      { status: 500 }
    );
  }
}

// POST - Create new gift card (admin)
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const settings = await prisma.settings.findFirst();
    const body = await request.json();

    const {
      amount,
      recipientEmail,
      recipientName,
      senderName,
      personalMessage,
      expiryDays,
    } = body;

    // Validate amount
    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: "Invalid amount" },
        { status: 400 }
      );
    }

    const minAmount = Number(settings?.giftCardMinAmount) || 50;
    const maxAmount = Number(settings?.giftCardMaxAmount) || 5000;

    if (amount < minAmount) {
      return NextResponse.json(
        { error: `Minimum amount is ${minAmount}` },
        { status: 400 }
      );
    }

    if (amount > maxAmount) {
      return NextResponse.json(
        { error: `Maximum amount is ${maxAmount}` },
        { status: 400 }
      );
    }

    // Generate unique code
    let code = generateGiftCardCode();
    let codeExists = await prisma.giftCard.findUnique({ where: { code } });
    while (codeExists) {
      code = generateGiftCardCode();
      codeExists = await prisma.giftCard.findUnique({ where: { code } });
    }

    // Calculate expiry date
    const defaultExpiryDays = settings?.giftCardExpiryDays || 365;
    const expiresAt = expiryDays !== null
      ? expiryDays > 0
        ? new Date(Date.now() + (expiryDays || defaultExpiryDays) * 24 * 60 * 60 * 1000)
        : null
      : new Date(Date.now() + defaultExpiryDays * 24 * 60 * 60 * 1000);

    // Create gift card with transaction
    const result = await prisma.$transaction(async (tx) => {
      const giftCard = await tx.giftCard.create({
        data: {
          code,
          initialBalance: amount,
          currentBalance: amount,
          recipientEmail,
          recipientName,
          senderName,
          personalMessage,
          status: "ACTIVE",
          expiresAt,
          createdByAdmin: true,
          adminId: session.user?.id,
        },
      });

      // Create issued transaction
      await tx.giftCardTransaction.create({
        data: {
          giftCardId: giftCard.id,
          type: "ISSUED",
          amount,
          balance: amount,
          description: "Gift card created by admin",
        },
      });

      return giftCard;
    });

    return NextResponse.json({
      success: true,
      giftCard: {
        ...result,
        initialBalance: Number(result.initialBalance),
        currentBalance: Number(result.currentBalance),
      },
    });
  } catch (error) {
    console.error("Error creating gift card:", error);
    return NextResponse.json(
      { error: "Failed to create gift card" },
      { status: 500 }
    );
  }
}
