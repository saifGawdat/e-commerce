import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET - Get all active flash sales for frontend
export async function GET() {
  try {
    const now = new Date();

    // Check if flash sales are enabled
    const settings = await prisma.settings.findFirst({
      select: { flashSalesEnabled: true },
    });

    if (!settings?.flashSalesEnabled) {
      return NextResponse.json({ flashSales: [] });
    }

    const flashSales = await prisma.flashSale.findMany({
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
        },
      },
      orderBy: [{ priority: "desc" }, { endDate: "asc" }],
    });

    return NextResponse.json({ flashSales });
  } catch (error) {
    console.error("Flash sales fetch error:", error);
    return NextResponse.json({ flashSales: [] });
  }
}
