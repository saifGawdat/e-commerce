import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { nanoid } from "nanoid";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, discountType, discountValue } = body;

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid email is required" },
        { status: 400 }
      );
    }

    // Check if email already has an exit intent coupon in the last 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const existingCoupon = await prisma.coupon.findFirst({
      where: {
        code: { startsWith: "EXIT-" },
        description: { contains: email.toLowerCase() },
        createdAt: { gte: thirtyDaysAgo },
      },
    });

    if (existingCoupon) {
      return NextResponse.json({
        success: true,
        couponCode: existingCoupon.code,
        message: "Existing coupon found",
      });
    }

    // Generate unique coupon code
    const couponCode = `EXIT-${nanoid(8).toUpperCase()}`;

    // Create coupon
    const coupon = await prisma.coupon.create({
      data: {
        code: couponCode,
        name: `Exit Intent - ${email}`,
        description: `Exit intent popup coupon for ${email.toLowerCase()}`,
        discountType: discountType === "FIXED_AMOUNT" ? "FIXED_AMOUNT" : "PERCENTAGE",
        discountValue: Number(discountValue) || 10,
        maxUsageTotal: 1,
        maxUsagePerUser: 1,
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Valid for 7 days
        isActive: true,
      },
    });

    // Add to newsletter if not already subscribed
    try {
      await prisma.newsletterSubscriber.upsert({
        where: { email: email.toLowerCase() },
        create: { email: email.toLowerCase() },
        update: {},
      });
    } catch (e) {
      // Ignore newsletter subscription errors
    }

    return NextResponse.json({
      success: true,
      couponCode: coupon.code,
    });
  } catch (error) {
    console.error("Exit intent capture error:", error);
    return NextResponse.json(
      { error: "Failed to create coupon" },
      { status: 500 }
    );
  }
}
