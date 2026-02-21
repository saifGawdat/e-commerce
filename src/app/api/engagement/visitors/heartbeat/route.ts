import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productId, sessionId } = body;

    if (!productId || !sessionId) {
      return NextResponse.json(
        { error: "productId and sessionId are required" },
        { status: 400 }
      );
    }

    // Upsert visitor session
    await prisma.productVisitorSession.upsert({
      where: {
        productId_sessionId: {
          productId,
          sessionId,
        },
      },
      create: {
        productId,
        sessionId,
        lastSeen: new Date(),
      },
      update: {
        lastSeen: new Date(),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Visitor heartbeat error:", error);
    return NextResponse.json(
      { error: "Failed to record heartbeat" },
      { status: 500 }
    );
  }
}
