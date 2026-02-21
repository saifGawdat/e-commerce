import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, phone } = body;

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

    // Get settings for cooldown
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

    // Check if email or phone has spun recently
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
        { error: "You have already used your spin. Try again later!" },
        { status: 400 }
      );
    }

    return NextResponse.json({ eligible: true });
  } catch (error) {
    console.error("Spin wheel eligibility error:", error);
    return NextResponse.json(
      { error: "Failed to check eligibility" },
      { status: 500 }
    );
  }
}
