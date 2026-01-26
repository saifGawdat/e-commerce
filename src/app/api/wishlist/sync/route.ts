import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Sync localStorage wishlist with database
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { localItems } = body;

    // Get existing DB wishlist items
    const dbItems = await prisma.wishlistItem.findMany({
      where: { userId: session.user.id },
    });

    // Create a set of productIds already in DB
    const dbProductIds = new Set(dbItems.map((item) => item.productId));

    // Add local items that don't exist in DB
    const newItems = (localItems || []).filter(
      (item: { productId: string }) => !dbProductIds.has(item.productId)
    );

    if (newItems.length > 0) {
      await prisma.wishlistItem.createMany({
        data: newItems.map((item: { productId: string }) => ({
          userId: session.user.id!,
          productId: item.productId,
        })),
        skipDuplicates: true,
      });
    }

    // Fetch final wishlist state
    const finalWishlist = await prisma.wishlistItem.findMany({
      where: { userId: session.user.id },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            price: true,
            images: { take: 1 },
          },
        },
      },
    });

    const items = finalWishlist.map((item) => ({
      id: item.id,
      productId: item.productId,
      name: item.product.name,
      slug: item.product.slug,
      price: Number(item.product.price),
      image: item.product.images[0]?.url || "",
    }));

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Sync wishlist error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
