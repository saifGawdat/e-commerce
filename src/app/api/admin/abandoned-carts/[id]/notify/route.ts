import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { discountPct } = body;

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

    // Update cart with recovery code and discount
    const updatedCart = await prisma.abandonedCart.update({
      where: { id },
      data: {
        recoveryCode,
        discountPct: discountPct || null,
        status: "NOTIFIED",
        notifiedAt: new Date(),
      },
    });

    // Get site settings for WhatsApp number
    const settings = await prisma.settings.findFirst();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://femlura.com";
    const recoveryUrl = `${siteUrl}/recover/${recoveryCode}`;

    // Generate notification content
    const discountText = discountPct
      ? `Use code at checkout for ${discountPct}% off!`
      : "Complete your purchase today!";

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
