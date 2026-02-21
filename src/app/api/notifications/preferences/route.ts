import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET user's notification preferences
export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let preferences = await prisma.notificationPreference.findUnique({
      where: { userId: session.user.id },
    });

    if (!preferences) {
      // Create default preferences
      preferences = await prisma.notificationPreference.create({
        data: {
          userId: session.user.id,
          wishlistPriceDrop: true,
          wishlistBackInStock: true,
          emailNotifications: true,
          whatsappNotifications: false,
        },
      });
    }

    return NextResponse.json({ preferences });
  } catch (error) {
    console.error("Error fetching notification preferences:", error);
    return NextResponse.json(
      { error: "Failed to fetch preferences" },
      { status: 500 }
    );
  }
}

// PUT - Update notification preferences
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const updateData: any = {};

    if (body.wishlistPriceDrop !== undefined) {
      updateData.wishlistPriceDrop = body.wishlistPriceDrop;
    }

    if (body.wishlistBackInStock !== undefined) {
      updateData.wishlistBackInStock = body.wishlistBackInStock;
    }

    if (body.emailNotifications !== undefined) {
      updateData.emailNotifications = body.emailNotifications;
    }

    if (body.whatsappNotifications !== undefined) {
      updateData.whatsappNotifications = body.whatsappNotifications;
    }

    if (body.preferredEmail !== undefined) {
      updateData.preferredEmail = body.preferredEmail || null;
    }

    if (body.preferredPhone !== undefined) {
      updateData.preferredPhone = body.preferredPhone || null;
    }

    const preferences = await prisma.notificationPreference.upsert({
      where: { userId: session.user.id },
      update: updateData,
      create: {
        userId: session.user.id,
        ...updateData,
      },
    });

    return NextResponse.json({
      success: true,
      preferences,
    });
  } catch (error) {
    console.error("Error updating notification preferences:", error);
    return NextResponse.json(
      { error: "Failed to update preferences" },
      { status: 500 }
    );
  }
}
