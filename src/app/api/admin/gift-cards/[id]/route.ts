import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

interface Params {
  params: Promise<{ id: string }>;
}

// GET gift card details
export async function GET(request: NextRequest, { params }: Params) {
  try {
    const session = await auth();

    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const giftCard = await prisma.giftCard.findUnique({
      where: { id },
      include: {
        purchasedBy: {
          select: { id: true, name: true, email: true },
        },
        owner: {
          select: { id: true, name: true, email: true },
        },
        transactions: {
          orderBy: { createdAt: "desc" },
          include: {
            order: {
              select: { orderNumber: true },
            },
          },
        },
      },
    });

    if (!giftCard) {
      return NextResponse.json({ error: "Gift card not found" }, { status: 404 });
    }

    return NextResponse.json({
      giftCard: {
        ...giftCard,
        initialBalance: Number(giftCard.initialBalance),
        currentBalance: Number(giftCard.currentBalance),
        transactions: giftCard.transactions.map((tx) => ({
          ...tx,
          amount: Number(tx.amount),
          balance: Number(tx.balance),
        })),
      },
    });
  } catch (error) {
    console.error("Error fetching gift card:", error);
    return NextResponse.json(
      { error: "Failed to fetch gift card" },
      { status: 500 }
    );
  }
}

// PUT - Update gift card
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const session = await auth();

    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    const giftCard = await prisma.giftCard.findUnique({
      where: { id },
    });

    if (!giftCard) {
      return NextResponse.json({ error: "Gift card not found" }, { status: 404 });
    }

    const updateData: any = {};

    if (body.status !== undefined) {
      updateData.status = body.status;
    }

    if (body.recipientEmail !== undefined) {
      updateData.recipientEmail = body.recipientEmail;
    }

    if (body.recipientName !== undefined) {
      updateData.recipientName = body.recipientName;
    }

    if (body.senderName !== undefined) {
      updateData.senderName = body.senderName;
    }

    if (body.personalMessage !== undefined) {
      updateData.personalMessage = body.personalMessage;
    }

    if (body.expiresAt !== undefined) {
      updateData.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;
    }

    const updated = await prisma.giftCard.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      giftCard: {
        ...updated,
        initialBalance: Number(updated.initialBalance),
        currentBalance: Number(updated.currentBalance),
      },
    });
  } catch (error) {
    console.error("Error updating gift card:", error);
    return NextResponse.json(
      { error: "Failed to update gift card" },
      { status: 500 }
    );
  }
}

// DELETE - Disable gift card
export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const session = await auth();

    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const giftCard = await prisma.giftCard.findUnique({
      where: { id },
    });

    if (!giftCard) {
      return NextResponse.json({ error: "Gift card not found" }, { status: 404 });
    }

    // Disable instead of delete to preserve records
    await prisma.giftCard.update({
      where: { id },
      data: { status: "DISABLED" },
    });

    return NextResponse.json({
      success: true,
      message: "Gift card disabled",
    });
  } catch (error) {
    console.error("Error disabling gift card:", error);
    return NextResponse.json(
      { error: "Failed to disable gift card" },
      { status: 500 }
    );
  }
}
