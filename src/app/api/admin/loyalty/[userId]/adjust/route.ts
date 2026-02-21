import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

interface Params {
  params: Promise<{ userId: string }>;
}

// POST - Manual points adjustment
export async function POST(request: NextRequest, { params }: Params) {
  try {
    const session = await auth();

    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { userId } = await params;
    const { amount, type, description } = await request.json();

    if (!amount || amount === 0) {
      return NextResponse.json(
        { error: "Amount is required and must not be zero" },
        { status: 400 }
      );
    }

    if (!["MANUAL_CREDIT", "MANUAL_DEBIT"].includes(type)) {
      return NextResponse.json(
        { error: "Type must be MANUAL_CREDIT or MANUAL_DEBIT" },
        { status: 400 }
      );
    }

    // Get or create user points
    let userPoints = await prisma.userPoints.findUnique({
      where: { userId },
    });

    if (!userPoints) {
      userPoints = await prisma.userPoints.create({
        data: {
          userId,
          balance: 0,
          lifetimeEarned: 0,
          lifetimeSpent: 0,
        },
      });
    }

    const pointsChange = type === "MANUAL_CREDIT" ? Math.abs(amount) : -Math.abs(amount);
    const newBalance = userPoints.balance + pointsChange;

    if (newBalance < 0) {
      return NextResponse.json(
        { error: "Adjustment would result in negative balance" },
        { status: 400 }
      );
    }

    // Use transaction to update both tables
    const result = await prisma.$transaction(async (tx) => {
      // Update user points
      const updated = await tx.userPoints.update({
        where: { userId },
        data: {
          balance: newBalance,
          lifetimeEarned:
            type === "MANUAL_CREDIT"
              ? { increment: Math.abs(amount) }
              : undefined,
          lifetimeSpent:
            type === "MANUAL_DEBIT"
              ? { increment: Math.abs(amount) }
              : undefined,
        },
      });

      // Create transaction record
      const transaction = await tx.pointsTransaction.create({
        data: {
          userId,
          type,
          amount: Math.abs(amount),
          balance: newBalance,
          description: description || `Manual ${type === "MANUAL_CREDIT" ? "credit" : "debit"} by admin`,
          adminId: session.user?.id,
        },
      });

      return { updated, transaction };
    });

    return NextResponse.json({
      success: true,
      newBalance: result.updated.balance,
      transaction: result.transaction,
    });
  } catch (error) {
    console.error("Error adjusting points:", error);
    return NextResponse.json(
      { error: "Failed to adjust points" },
      { status: 500 }
    );
  }
}
