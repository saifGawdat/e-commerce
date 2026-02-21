import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { nanoid } from "nanoid";

export async function POST(request: Request) {
  try {
    const session = await auth();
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
      // Loyalty & Gift Card fields
      pointsToRedeem,
      pointsDiscount,
      giftCardCode,
      giftCardDiscount,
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

    // Validate all product IDs exist
    const productIds = items.map((item: { productId: string }) => item.productId);
    const existingProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true },
    });
    const existingIds = new Set(existingProducts.map((p) => p.id));
    const missingIds = productIds.filter((id: string) => !existingIds.has(id));

    if (missingIds.length > 0) {
      return NextResponse.json(
        { error: "Some products in your cart are no longer available. Please refresh your cart and try again." },
        { status: 400 }
      );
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

    // Get settings for loyalty points calculation
    const settings = await prisma.settings.findFirst();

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
        // Loyalty & Gift Card fields
        pointsRedeemed: pointsToRedeem || 0,
        pointsDiscount: pointsDiscount || 0,
        giftCardCode: giftCardCode || null,
        giftCardDiscount: giftCardDiscount || 0,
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

    // Create social proof event if enabled
    if (settings?.socialProofEnabled && items.length > 0) {
      const firstItem = items[0] as { productId: string; name: string; image?: string };
      try {
        await prisma.socialProofEvent.create({
          data: {
            orderId: order.id,
            productId: firstItem.productId,
            productName: firstItem.name,
            productImage: firstItem.image || null,
            customerName: firstName,
            customerCity: governorate,
          },
        });
      } catch (e) {
        // Silently fail - don't block order creation
        console.error("Failed to create social proof event:", e);
      }
    }

    // Handle loyalty points redemption and earning
    if (settings?.loyaltyEnabled && session?.user?.id) {
      const pointsPerEgp = Number(settings.loyaltyPointsPerEgp);

      // Calculate points earned on subtotal (after coupon discount, before points/gift card)
      const earnableAmount = subtotal - (discountAmount || 0);
      const pointsEarned = Math.floor(earnableAmount * pointsPerEgp);

      // Get or create user points
      let userPoints = await prisma.userPoints.findUnique({
        where: { userId: user.id },
      });

      if (!userPoints) {
        userPoints = await prisma.userPoints.create({
          data: {
            userId: user.id,
            balance: 0,
            lifetimeEarned: 0,
            lifetimeSpent: 0,
          },
        });
      }

      // Handle points redemption
      if (pointsToRedeem && pointsToRedeem > 0) {
        // Verify user has enough points
        if (userPoints.balance >= pointsToRedeem) {
          const newBalance = userPoints.balance - pointsToRedeem + pointsEarned;

          await prisma.$transaction([
            // Update user points
            prisma.userPoints.update({
              where: { userId: user.id },
              data: {
                balance: newBalance,
                lifetimeSpent: { increment: pointsToRedeem },
                lifetimeEarned: { increment: pointsEarned },
              },
            }),
            // Create redemption transaction
            prisma.pointsTransaction.create({
              data: {
                userId: user.id,
                type: "REDEEMED",
                amount: pointsToRedeem,
                balance: userPoints.balance - pointsToRedeem,
                description: `Redeemed for order #${order.orderNumber}`,
                orderId: order.id,
              },
            }),
            // Create earned transaction if points were earned
            ...(pointsEarned > 0
              ? [
                  prisma.pointsTransaction.create({
                    data: {
                      userId: user.id,
                      type: "EARNED",
                      amount: pointsEarned,
                      balance: newBalance,
                      description: `Earned from order #${order.orderNumber}`,
                      orderId: order.id,
                    },
                  }),
                ]
              : []),
            // Update order with points earned
            prisma.order.update({
              where: { id: order.id },
              data: { pointsEarned },
            }),
          ]);
        }
      } else if (pointsEarned > 0) {
        // Just earning points (no redemption)
        await prisma.$transaction([
          prisma.userPoints.update({
            where: { userId: user.id },
            data: {
              balance: { increment: pointsEarned },
              lifetimeEarned: { increment: pointsEarned },
            },
          }),
          prisma.pointsTransaction.create({
            data: {
              userId: user.id,
              type: "EARNED",
              amount: pointsEarned,
              balance: userPoints.balance + pointsEarned,
              description: `Earned from order #${order.orderNumber}`,
              orderId: order.id,
            },
          }),
          prisma.order.update({
            where: { id: order.id },
            data: { pointsEarned },
          }),
        ]);
      }
    }

    // Handle gift card redemption
    if (settings?.giftCardsEnabled && giftCardCode && giftCardDiscount > 0) {
      const giftCard = await prisma.giftCard.findUnique({
        where: { code: giftCardCode.toUpperCase() },
      });

      if (giftCard && giftCard.status === "ACTIVE") {
        const currentBalance = Number(giftCard.currentBalance);
        const newBalance = currentBalance - giftCardDiscount;
        const newStatus = newBalance <= 0 ? "DEPLETED" : "ACTIVE";

        await prisma.$transaction([
          prisma.giftCard.update({
            where: { id: giftCard.id },
            data: {
              currentBalance: Math.max(0, newBalance),
              status: newStatus,
            },
          }),
          prisma.giftCardTransaction.create({
            data: {
              giftCardId: giftCard.id,
              type: "REDEEMED",
              amount: giftCardDiscount,
              balance: Math.max(0, newBalance),
              orderId: order.id,
              description: `Redeemed for order #${order.orderNumber}`,
            },
          }),
        ]);
      }
    }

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
