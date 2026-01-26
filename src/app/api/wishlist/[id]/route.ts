import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

    // Check if this is a productId or wishlistItem id
    // First try to find by productId
    let item = await prisma.wishlistItem.findFirst({
      where: { productId: id, userId: session.user.id },
    });

    // If not found, try to find by wishlist item id
    if (!item) {
      item = await prisma.wishlistItem.findFirst({
        where: { id, userId: session.user.id },
      });
    }

    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    await prisma.wishlistItem.delete({ where: { id: item.id } });

    return NextResponse.json({ message: "Item removed" });
  } catch (error) {
    console.error("Delete wishlist item error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
