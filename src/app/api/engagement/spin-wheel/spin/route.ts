import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { nanoid } from "nanoid";

interface Prize {
  label: string;
  value: string;
  color: string;
  probability: number;
}

function selectPrize(prizes: Prize[]): { prize: Prize; index: number } {
  // Calculate total probability
  const totalProbability = prizes.reduce((sum, p) => sum + p.probability, 0);

  // Generate random number
  const random = Math.random() * totalProbability;

  // Select prize based on weighted probability
  let cumulative = 0;
  for (let i = 0; i < prizes.length; i++) {
    cumulative += prizes[i].probability;
    if (random <= cumulative) {
      return { prize: prizes[i], index: i };
    }
  }

  // Fallback to last prize
  return { prize: prizes[prizes.length - 1], index: prizes.length - 1 };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, phone, prizes } = body;

    if (!email && !phone) {
      return NextResponse.json(
        { error: "Email or phone is required" },
        { status: 400 }
      );
    }

    if (email && !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid email is required" },
        { status: 400 }
      );
    }

    if (!prizes || !Array.isArray(prizes) || prizes.length === 0) {
      return NextResponse.json(
        { error: "Invalid prizes configuration" },
        { status: 400 }
      );
    }

    // Check eligibility again (server-side validation)
    const settings = await prisma.settings.findFirst({
      select: {
        spinWheelEnabled: true,
        spinWheelCooldownDays: true,
      },
    });

    if (!settings?.spinWheelEnabled) {
      return NextResponse.json(
        { error: "Spin wheel is not available" },
        { status: 400 }
      );
    }

    const cooldownDays = settings.spinWheelCooldownDays || 7;
    const cooldownDate = new Date(Date.now() - cooldownDays * 24 * 60 * 60 * 1000);

    const conditions = [];
    if (email) {
      conditions.push({ email: email.toLowerCase(), createdAt: { gte: cooldownDate } });
    }
    if (phone) {
      conditions.push({ phone, createdAt: { gte: cooldownDate } });
    }

    const recentSpin = await prisma.spinWheelEntry.findFirst({
      where: { OR: conditions },
    });

    if (recentSpin) {
      return NextResponse.json(
        { error: "Already spun recently" },
        { status: 400 }
      );
    }

    // Select winning prize
    const { prize, index } = selectPrize(prizes);

    let couponCode: string | null = null;

    // Create coupon if prize has value (not "none" or "try_again")
    if (prize.value && prize.value !== "none" && prize.value !== "try_again") {
      couponCode = `SPIN-${nanoid(8).toUpperCase()}`;

      const discountType = prize.value === "free_shipping" ? "FREE_SHIPPING" : "PERCENTAGE";
      const discountValue = prize.value === "free_shipping" ? 0 : parseFloat(prize.value) || 10;

      await prisma.coupon.create({
        data: {
          code: couponCode,
          name: `Spin Wheel Prize - ${email || phone}`,
          description: `Spin wheel prize "${prize.label}" for ${email ? email.toLowerCase() : phone}`,
          discountType,
          discountValue,
          maxUsageTotal: 1,
          maxUsagePerUser: 1,
          startDate: new Date(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Valid for 30 days
          isActive: true,
        },
      });
    }

    // Record the spin
    await prisma.spinWheelEntry.create({
      data: {
        email: email ? email.toLowerCase() : null,
        phone: phone || null,
        prizeWon: prize.label,
        couponCode,
        expiresAt: couponCode
          ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          : null,
      },
    });

    // Add to newsletter (only if email provided)
    if (email) {
      try {
        await prisma.newsletterSubscriber.upsert({
          where: { email: email.toLowerCase() },
          create: { email: email.toLowerCase() },
          update: {},
        });
      } catch (e) {
        // Ignore newsletter errors
      }
    }

    return NextResponse.json({
      success: true,
      winningIndex: index,
      prize: prize.label,
      couponCode,
    });
  } catch (error) {
    console.error("Spin wheel error:", error);
    return NextResponse.json(
      { error: "Failed to process spin" },
      { status: 500 }
    );
  }
}
