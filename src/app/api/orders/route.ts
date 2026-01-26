import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { nanoid } from "nanoid";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      firstName,
      lastName,
      email,
      phone,
      address,
      apartment,
      city,
      governorate,
      postalCode,
      notes,
      items,
      subtotal,
      shippingFee,
      total,
      discountAmount,
      couponCode,
      paymentMethod,
      status,
    } = body;

    // Check if user exists, create if not
    let user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: `${firstName} ${lastName}`,
          phone,
        },
      });
    }

    // Generate order number
    const orderNumber = `FML-${Date.now().toString(36).toUpperCase()}-${nanoid(4).toUpperCase()}`;

    // Map payment method to enum
    const paymentMethodEnum = paymentMethod === "whatsapp"
      ? "WHATSAPP"
      : paymentMethod === "paymob"
        ? "PAYMOB"
        : "CASH_ON_DELIVERY";

    // Look up coupon if code provided
    let coupon = null;
    if (couponCode) {
      coupon = await prisma.coupon.findUnique({
        where: { code: couponCode },
      });
    }

    // Create the order
    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: user.id,
        status: status?.toUpperCase() || "PENDING",
        subtotal,
        discountAmount: discountAmount || 0,
        couponCode: couponCode || null,
        shippingFee,
        total,
        paymentMethod: paymentMethodEnum,
        paymentStatus: "PENDING",
        shippingName: `${firstName} ${lastName}`,
        shippingPhone: phone,
        shippingStreet: apartment ? `${address}, ${apartment}` : address,
        shippingCity: city,
        shippingGov: governorate,
        notes,
        items: {
          create: items.map((item: { productId: string; name: string; price: number; quantity: number; size?: string }) => ({
            productId: item.productId,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            size: item.size || null,
          })),
        },
      },
      include: {
        items: true,
      },
    });

    // Track coupon usage if a coupon was applied
    if (coupon && discountAmount > 0) {
      await prisma.$transaction([
        // Create usage record
        prisma.couponUsage.create({
          data: {
            couponId: coupon.id,
            orderId: order.id,
            userId: user.id,
            email: email.toLowerCase(),
            discount: discountAmount,
          },
        }),
        // Increment usage count on coupon
        prisma.coupon.update({
          where: { id: coupon.id },
          data: { usageCount: { increment: 1 } },
        }),
      ]);
    }

    // Handle free shipping coupon (no discount amount but still used)
    if (coupon && !discountAmount && coupon.discountType === "FREE_SHIPPING") {
      await prisma.$transaction([
        prisma.couponUsage.create({
          data: {
            couponId: coupon.id,
            orderId: order.id,
            userId: user.id,
            email: email.toLowerCase(),
            discount: 0, // Free shipping has no monetary discount
          },
        }),
        prisma.coupon.update({
          where: { id: coupon.id },
          data: { usageCount: { increment: 1 } },
        }),
      ]);
    }

    // Mark abandoned carts with this coupon as recovered
    if (coupon) {
      await prisma.abandonedCart.updateMany({
        where: {
          couponId: coupon.id,
          email,
          status: { in: ["ACTIVE", "NOTIFIED"] },
        },
        data: {
          status: "RECOVERED",
          recoveredAt: new Date(),
        },
      });
    }

    // Also mark any active abandoned carts for this email as recovered
    await prisma.abandonedCart.updateMany({
      where: {
        email,
        status: "ACTIVE",
      },
      data: {
        status: "RECOVERED",
        recoveredAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        total: Number(order.total),
        status: order.status,
      },
    });
  } catch (error) {
    console.error("Order creation error:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}
