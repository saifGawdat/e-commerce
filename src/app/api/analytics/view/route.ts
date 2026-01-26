import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const body = await request.json();
    const { productId, source } = body;

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    // Get or create session ID for anonymous users
    const cookieStore = await cookies();
    let sessionId = cookieStore.get("analytics_session")?.value;

    if (!sessionId) {
      sessionId = `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      // Note: Cookie will be set in the response
    }

    // Create the view record
    await prisma.productView.create({
      data: {
        productId,
        userId: session?.user?.id || null,
        sessionId: session?.user?.id ? null : sessionId,
        source: source || "direct",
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
    console.error("Track view error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
