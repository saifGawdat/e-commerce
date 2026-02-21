import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDiscount } from "@/lib/coupon-utils";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { couponId } = body;

    // Get the abandoned cart
    const cart = await prisma.abandonedCart.findUnique({
      where: { id },
    });

    if (!cart) {
      return NextResponse.json(
        { error: "Cart not found" },
        { status: 404 }
      );
    }

    if (!cart.email && !cart.phone) {
      return NextResponse.json(
        { error: "Cart has no contact information" },
        { status: 400 }
      );
    }

    // Generate recovery code
    const recoveryCode = `RECOVER-${nanoid(10)}`;

    // Get coupon details if provided
    let coupon = null;
    if (couponId) {
      coupon = await prisma.coupon.findUnique({
        where: { id: couponId },
      });
    }

    // Update cart with recovery code and coupon
    const updatedCart = await prisma.abandonedCart.update({
      where: { id },
      data: {
        recoveryCode,
        couponId: couponId || null,
        status: "NOTIFIED",
        notifiedAt: new Date(),
      },
    });

    // Get site settings for WhatsApp number
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://femlura.com";
    const recoveryUrl = `${siteUrl}/recover/${recoveryCode}`;

    // Generate notification content
    let discountText = "Complete your purchase today!";
    if (coupon) {
      const discountLabel = formatDiscount(coupon.discountType, Number(coupon.discountValue));
      discountText = `Get ${discountLabel} off with your exclusive link!`;
    }

    const notificationContent = {
      whatsapp: {
        number: cart.phone,
        message: `Hi! You left some beautiful items in your cart at Femlura. ${discountText}\n\nRecover your cart: ${recoveryUrl}`,
      },
      email: {
        to: cart.email,
        subject: "Complete Your Femlura Purchase",
        body: `You have items waiting in your cart. ${discountText}\n\nRecovery Link: ${recoveryUrl}`,
      },
    };

    return NextResponse.json({
      cart: updatedCart,
      coupon,
      recoveryUrl,
      notification: notificationContent,
      whatsappLink: cart.phone
        ? `https://wa.me/${cart.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(notificationContent.whatsapp.message)}`
        : null,
    });
  } catch (error) {
    console.error("Notify abandoned cart error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
