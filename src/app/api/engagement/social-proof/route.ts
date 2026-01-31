import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    // Get events from the last 24 hours
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const events = await prisma.socialProofEvent.findMany({
      where: {
        createdAt: {
          gte: twentyFourHoursAgo,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 50,
    });

    // Get product slugs for linking
    const productIds = [...new Set(events.map((e) => e.productId))];
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, slug: true },
    });

    const productSlugMap = new Map(products.map((p) => [p.id, p.slug]));

    const eventsWithSlugs = events.map((event) => ({
      ...event,
      productSlug: productSlugMap.get(event.productId),
    }));

    return NextResponse.json({ events: eventsWithSlugs });
  } catch (error) {
    console.error("Failed to fetch social proof events:", error);
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 }
    );
  }
}
