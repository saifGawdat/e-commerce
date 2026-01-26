import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const body = await request.json();
    const { productId, action } = body;

    if (!productId || !action) {
      return NextResponse.json(
        { error: "Product ID and action are required" },
        { status: 400 }
      );
    }

    // Validate action
    const validActions = ["add_to_cart", "add_to_wishlist", "buy_now"];
    if (!validActions.includes(action)) {
      return NextResponse.json(
        { error: "Invalid action" },
        { status: 400 }
      );
    }

    // Get session ID for anonymous users
    const cookieStore = await cookies();
    let sessionId = cookieStore.get("analytics_session")?.value;

    if (!sessionId && !session?.user?.id) {
      sessionId = `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Create the click record
    await prisma.productClick.create({
      data: {
        productId,
        userId: session?.user?.id || null,
        sessionId: session?.user?.id ? null : sessionId,
        action,
      },
    });

    const response = NextResponse.json({ success: true });

    // Set session cookie for anonymous users
    if (!session?.user?.id && sessionId) {
      response.cookies.set("analytics_session", sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
    }

    return response;
  } catch (error) {
    console.error("Track click error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
