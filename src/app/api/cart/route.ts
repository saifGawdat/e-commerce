import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const cartItems = await prisma.cartItem.findMany({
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

    const items = cartItems.map((item) => ({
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
    console.error("Get cart error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { productId, quantity, size } = body;

    // Check if item already exists
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        userId: session.user.id,
        productId,
        size: size || null,
      },
    });

    if (existingItem) {
      // Update quantity
      const updatedItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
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
    }

    // Create new item
    const newItem = await prisma.cartItem.create({
      data: {
        userId: session.user.id,
        productId,
        quantity,
        size,
      },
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
        id: newItem.id,
        productId: newItem.productId,
        name: newItem.product.name,
        slug: newItem.product.slug,
        price: Number(newItem.product.price),
        image: newItem.product.images[0]?.url || "",
        quantity: newItem.quantity,
        size: newItem.size,
      },
    }, { status: 201 });
  } catch (error) {
    console.error("Add to cart error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.cartItem.deleteMany({
      where: { userId: session.user.id },
    });

    return NextResponse.json({ message: "Cart cleared" });
  } catch (error) {
    console.error("Clear cart error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
