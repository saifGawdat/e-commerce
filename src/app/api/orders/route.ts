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
      paymentMethod,
      status,
      recoveryCode,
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

    // Create the order
    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: user.id,
        status: status?.toUpperCase() || "PENDING",
        subtotal,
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
          create: items.map((item: any) => ({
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

    // Mark abandoned cart as recovered if recovery code was used
    if (recoveryCode) {
      await prisma.abandonedCart.updateMany({
        where: { recoveryCode },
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
