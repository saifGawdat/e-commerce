import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

interface Params {
  params: Promise<{ id: string }>;
}

// POST - Adjust gift card balance
export async function POST(request: NextRequest, { params }: Params) {
  try {
    const session = await auth();

    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { amount, type, description } = await request.json();

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: "Amount must be greater than 0" },
        { status: 400 }
      );
    }

    if (!["credit", "debit"].includes(type)) {
      return NextResponse.json(
        { error: "Type must be credit or debit" },
        { status: 400 }
      );
    }

    const giftCard = await prisma.giftCard.findUnique({
      where: { id },
    });

    if (!giftCard) {
      return NextResponse.json({ error: "Gift card not found" }, { status: 404 });
    }

    const currentBalance = Number(giftCard.currentBalance);
    const adjustmentAmount = type === "credit" ? amount : -amount;
    const newBalance = currentBalance + adjustmentAmount;

    if (newBalance < 0) {
      return NextResponse.json(
        { error: "Adjustment would result in negative balance" },
        { status: 400 }
      );
    }

    // Determine new status
    let newStatus = giftCard.status;
    if (newBalance === 0 && giftCard.status === "ACTIVE") {
      newStatus = "DEPLETED";
    } else if (newBalance > 0 && giftCard.status === "DEPLETED") {
      newStatus = "ACTIVE";
    }

    // Use transaction to update both
    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.giftCard.update({
        where: { id },
        data: {
          currentBalance: newBalance,
          status: newStatus,
        },
      });

      const transaction = await tx.giftCardTransaction.create({
        data: {
          giftCardId: id,
          type: "ADJUSTMENT",
          amount: Math.abs(amount),
          balance: newBalance,
          description: description || `Manual ${type} by admin`,
        },
      });

      return { updated, transaction };
    });

    return NextResponse.json({
      success: true,
      giftCard: {
        ...result.updated,
        initialBalance: Number(result.updated.initialBalance),
        currentBalance: Number(result.updated.currentBalance),
      },
      transaction: {
        ...result.transaction,
        amount: Number(result.transaction.amount),
        balance: Number(result.transaction.balance),
      },
    });
  } catch (error) {
    console.error("Error adjusting gift card balance:", error);
    return NextResponse.json(
      { error: "Failed to adjust balance" },
      { status: 500 }
    );
  }
}
