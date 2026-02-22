import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Create or update an abandoned cart record
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const body = await request.json();
    const { email, phone, items, totalValue } = body;

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: "Cart items are required" },
        { status: 400 }
      );
    }

    if (!email && !phone && !session?.user?.id) {
      return NextResponse.json(
        { error: "Email, phone, or user ID is required" },
        { status: 400 }
      );
    }

    // Check for existing active abandoned cart
    const existingCart = await prisma.abandonedCart.findFirst({
      where: {
        OR: [
          { userId: session?.user?.id },
          { email: email },
          { phone: phone },
        ].filter(Boolean),
        status: "ACTIVE",
      },
      orderBy: { createdAt: "desc" },
    });

    if (existingCart) {
      // Update existing cart
      const updatedCart = await prisma.abandonedCart.update({
        where: { id: existingCart.id },
        data: {
          items,
          totalValue,
          email: email || existingCart.email,
          phone: phone || existingCart.phone,
        },
      });

      return NextResponse.json({ cart: updatedCart });
    }

    // Create new abandoned cart
    const newCart = await prisma.abandonedCart.create({
      data: {
        userId: session?.user?.id || null,
        email,
        phone,
        items,
        totalValue,
        status: "ACTIVE",
      },
    });

    return NextResponse.json({ cart: newCart }, { status: 201 });
  } catch (error) {
    console.error("Create abandoned cart error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

// Get abandoned cart by recovery code
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (session?.user?.role === "ADMIN") {
      return NextResponse.json(
        {
          error:
            "This recovery link is for the customer. Open it in a private window or when logged out to restore the cart.",
        },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");

    if (!code) {
      return NextResponse.json(
        { error: "Recovery code is required" },
        { status: 400 }
      );
    }

    const cart = await prisma.abandonedCart.findUnique({
      where: { recoveryCode: code },
      include: {
        coupon: {
          select: {
            code: true,
            discountType: true,
            discountValue: true,
          },
        },
      },
    });

    if (!cart) {
      return NextResponse.json(
        { error: "Cart not found" },
        { status: 404 }
      );
    }

    if (cart.status === "RECOVERED") {
      return NextResponse.json(
        { error: "This cart has already been recovered" },
        { status: 400 }
      );
    }

    if (cart.status === "EXPIRED") {
      return NextResponse.json(
        { error: "This recovery link has expired" },
        { status: 400 }
      );
    }

    return NextResponse.json({ cart });
  } catch (error) {
    console.error("Get abandoned cart error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
