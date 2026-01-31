import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET - Get the current active flash sale for homepage (highest priority)
export async function GET() {
  try {
    const now = new Date();

    // Check if flash sales are enabled
    const settings = await prisma.settings.findFirst({
      select: { flashSalesEnabled: true },
    });

    if (!settings?.flashSalesEnabled) {
      return NextResponse.json({ flashSale: null });
    }

    const flashSale = await prisma.flashSale.findFirst({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
      include: {
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                nameAr: true,
                slug: true,
                price: true,
                comparePrice: true,
                inStock: true,
                isNew: true,
                images: {
                  take: 2,
                  orderBy: { position: "asc" },
                },
                category: {
                  select: {
                    name: true,
                    nameAr: true,
                  },
                },
              },
            },
          },
          orderBy: { position: "asc" },
          take: 8, // Limit products for homepage display
        },
        _count: {
          select: {
            products: true,
          },
        },
      },
      orderBy: [{ priority: "desc" }, { endDate: "asc" }],
    });

    return NextResponse.json({ flashSale });
  } catch (error) {
    console.error("Active flash sale fetch error:", error);
    return NextResponse.json({ flashSale: null });
  }
}
