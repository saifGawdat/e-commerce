import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email || !email.includes("@")) {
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

    // Check if email has spun recently
    const cooldownDays = settings.spinWheelCooldownDays || 7;
    const cooldownDate = new Date(Date.now() - cooldownDays * 24 * 60 * 60 * 1000);

    const recentSpin = await prisma.spinWheelEntry.findFirst({
      where: {
        email: email.toLowerCase(),
        createdAt: { gte: cooldownDate },
      },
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
