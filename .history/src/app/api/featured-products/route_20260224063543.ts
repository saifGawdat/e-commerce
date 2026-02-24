import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get("limit") || "4");
    const type = searchParams.get("type") || "random"; // "featured", "bestsellers", "random"

    let products;

    if (type === "featured") {
      // Get featured products
      products = await prisma.product.findMany({
        where: {
          featured: true,
          inStock: true,
        },
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          images: {
            orderBy: { position: "asc" },
            take: 2, // Get first 2 images for hover effect
          },
          category: {
            select: { id: true, name: true, nameAr: true, slug: true },
          },
        },
      });
    } else if (type === "bestsellers") {
      // Get best selling products based on order items
      const bestSellers = await prisma.orderItem.groupBy({
        by: ["productId"],
        _sum: {
          quantity: true,
        },
        orderBy: {
          _sum: {
            quantity: "desc",
          },
        },
        take: limit,
      });

      if (bestSellers.length > 0) {
        const productIds = bestSellers.map((item) => item.productId);
        products = await prisma.product.findMany({
          where: {
            id: { in: productIds },
            inStock: true,
          },
          include: {
            images: {
              orderBy: { position: "asc" },
              take: 2,
            },
            category: {
              select: { id: true, name: true, nameAr: true, slug: true },
            },
          },
        });

        // Sort by sales volume
        products.sort((a, b) => {
          const aSales =
            bestSellers.find((item) => item.productId === a.id)?._sum
              .quantity || 0;
          const bSales =
            bestSellers.find((item) => item.productId === b.id)?._sum
              .quantity || 0;
          return bSales - aSales;
        });
      } else {
        // Fallback to random if no sales data
        products = await getRandomProducts(limit);
      }
    } else {
      // Random products
      products = await getRandomProducts(limit);
    }

    // If we don't have enough products, fill with random ones
    if (products.length < limit) {
      const additionalLimit = limit - products.length;
      const existingIds = products.map((p) => p.id);
      const additionalProducts = await prisma.product.findMany({
        where: {
          id: { notIn: existingIds },
          inStock: true,
        },
        take: additionalLimit,
        orderBy: { createdAt: "desc" },
        include: {
          images: {
            orderBy: { position: "asc" },
            take: 2,
          },
          category: {
            select: { id: true, name: true, nameAr: true, slug: true },
          },
        },
      });
      products = [...products, ...additionalProducts];
    }

    return NextResponse.json({ data: products });
  } catch (error) {
    console.error("Error fetching featured products:", error);
    return NextResponse.json(
      { error: "Failed to fetch featured products" },
      { status: 500 },
    );
  }
}

async function getRandomProducts(limit: number) {
  // Get random products by using a random offset
  const totalProducts = await prisma.product.count({
    where: { inStock: true },
  });

  if (totalProducts === 0) return [];

  const randomOffset = Math.floor(
    Math.random() * Math.max(0, totalProducts - limit),
  );

  return await prisma.product.findMany({
    where: { inStock: true },
    skip: randomOffset,
    take: limit,
    include: {
      images: {
        orderBy: { position: "asc" },
        take: 2,
      },
      category: {
        select: { id: true, name: true, nameAr: true, slug: true },
      },
    },
  });
}
