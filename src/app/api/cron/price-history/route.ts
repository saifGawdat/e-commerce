import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Verify cron secret
function verifyCronSecret(request: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return true; // Allow in development

  const authHeader = request.headers.get("authorization");
  return authHeader === `Bearer ${cronSecret}`;
}

// POST - Record current prices for all products
export async function POST(request: NextRequest) {
  try {
    if (!verifyCronSecret(request)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get all products
    const products = await prisma.product.findMany({
      select: {
        id: true,
        price: true,
        comparePrice: true,
      },
    });

    // Create price history records in batches
    const batchSize = 100;
    let recorded = 0;

    for (let i = 0; i < products.length; i += batchSize) {
      const batch = products.slice(i, i + batchSize);

      await prisma.priceHistory.createMany({
        data: batch.map((product) => ({
          productId: product.id,
          price: product.price,
          comparePrice: product.comparePrice,
        })),
      });

      recorded += batch.length;
    }

    // Clean up old records (keep only last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    await prisma.priceHistory.deleteMany({
      where: {
        recordedAt: {
          lt: thirtyDaysAgo,
        },
      },
    });

    return NextResponse.json({
      success: true,
      recorded,
      message: `Recorded prices for ${recorded} products`,
    });
  } catch (error) {
    console.error("Error recording price history:", error);
    return NextResponse.json(
      { error: "Failed to record price history" },
      { status: 500 }
    );
  }
}

// GET - For manual trigger or health check
export async function GET(request: NextRequest) {
  return POST(request);
}
