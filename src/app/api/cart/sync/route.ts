import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Sync localStorage cart with database
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { localItems } = body;

    // Get existing DB cart items
    const dbItems = await prisma.cartItem.findMany({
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

    // Merge strategy: DB items take priority, then add unique local items
    const mergedItems = new Map();

    // Add DB items
    for (const item of dbItems) {
      const key = `${item.productId}-${item.size || "default"}`;
      mergedItems.set(key, {
        productId: item.productId,
        quantity: item.quantity,
        size: item.size,
        dbId: item.id,
      });
    }

    // Merge local items
    for (const localItem of localItems || []) {
      const key = `${localItem.productId}-${localItem.size || "default"}`;
      if (mergedItems.has(key)) {
        // Item exists in DB, add quantities
        const existing = mergedItems.get(key);
        existing.quantity += localItem.quantity;
      } else {
        // New item from local storage
        mergedItems.set(key, {
          productId: localItem.productId,
          quantity: localItem.quantity,
          size: localItem.size || null,
          dbId: null,
        });
      }
    }

    // Update DB with merged items
    const operations = [];

    for (const [_, item] of mergedItems) {
      if (item.dbId) {
        // Update existing
        operations.push(
          prisma.cartItem.update({
            where: { id: item.dbId },
            data: { quantity: item.quantity },
          })
        );
      } else {
        // Create new
        operations.push(
          prisma.cartItem.create({
            data: {
              userId: session.user.id,
              productId: item.productId,
              quantity: item.quantity,
              size: item.size,
            },
          })
        );
      }
    }

    await prisma.$transaction(operations);

    // Fetch final cart state
    const finalCart = await prisma.cartItem.findMany({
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

    const items = finalCart.map((item) => ({
      id: item.id,
      productId: item.productId,
      name: item.product.name,
      slug: item.product.slug,
      price: Number(item.product.price),
      image: item.product.images[0]?.url || "",
      quantity: item.quantity,
      size: item.size,
    }));

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Sync cart error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
