import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const { id } = await params;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { quantity } = body;

    // Verify item belongs to user
    const existingItem = await prisma.cartItem.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existingItem) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    if (quantity < 1) {
      await prisma.cartItem.delete({ where: { id } });
      return NextResponse.json({ message: "Item removed" });
    }

    const updatedItem = await prisma.cartItem.update({
      where: { id },
      data: { quantity },
      include: {
        product: {
          select: {
            name: true,
            slug: true,
            price: true,
            images: { take: 1 },
          },
        },
      },
    });

    return NextResponse.json({
      item: {
        id: updatedItem.id,
        productId: updatedItem.productId,
        name: updatedItem.product.name,
        slug: updatedItem.product.slug,
        price: Number(updatedItem.product.price),
        image: updatedItem.product.images[0]?.url || "",
        quantity: updatedItem.quantity,
        size: updatedItem.size,
      },
    });
  } catch (error) {
    console.error("Update cart item error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const { id } = await params;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify item belongs to user
    const existingItem = await prisma.cartItem.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existingItem) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    await prisma.cartItem.delete({ where: { id } });

    return NextResponse.json({ message: "Item removed" });
  } catch (error) {
    console.error("Delete cart item error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
