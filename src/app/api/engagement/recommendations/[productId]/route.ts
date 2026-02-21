import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const { productId } = await params;

    if (!productId) {
      return NextResponse.json(
        { error: "productId is required" },
        { status: 400 }
      );
    }

    // Get settings
    const settings = await prisma.settings.findFirst({
      select: {
        recommendationsEnabled: true,
        recommendationsLimit: true,
        recommendationsType: true,
      },
    });

    if (!settings?.recommendationsEnabled) {
      return NextResponse.json({ products: [] });
    }

    const limit = settings.recommendationsLimit || 4;
    const type = settings.recommendationsType || "purchase_history";

    // Get the current product's category
    const currentProduct = await prisma.product.findUnique({
      where: { id: productId },
      select: { categoryId: true, price: true },
    });

    if (!currentProduct) {
      return NextResponse.json({ products: [] });
    }

    let recommendedProducts: any[] = [];

    if (type === "purchase_history") {
      // Find products frequently bought together
      // Get orders that contain this product
      const ordersWithProduct = await prisma.orderItem.findMany({
        where: { productId },
        select: { orderId: true },
        take: 100,
      });

      const orderIds = ordersWithProduct.map((o) => o.orderId);

      if (orderIds.length > 0) {
        // Find other products in those orders
        const frequentlyBoughtTogether = await prisma.orderItem.groupBy({
          by: ["productId"],
          where: {
            orderId: { in: orderIds },
            productId: { not: productId },
          },
          _count: {
            productId: true,
          },
          orderBy: {
            _count: {
              productId: "desc",
            },
          },
          take: limit,
        });

        const productIds = frequentlyBoughtTogether.map((p) => p.productId);

        if (productIds.length > 0) {
          recommendedProducts = await prisma.product.findMany({
            where: {
              id: { in: productIds },
              inStock: true,
            },
            select: {
              id: true,
              name: true,
              slug: true,
              price: true,
              comparePrice: true,
              isNew: true,
              inStock: true,
              images: {
                select: { url: true, alt: true },
                take: 1,
                orderBy: { position: "asc" },
              },
              category: {
                select: { name: true },
              },
            },
            take: limit,
          });
        }
      }
    }

    // Fallback to category-based recommendations
    if (recommendedProducts.length < limit) {
      const existingIds = recommendedProducts.map((p) => p.id);
      const categoryProducts = await prisma.product.findMany({
        where: {
          categoryId: currentProduct.categoryId,
          inStock: true,
          AND: [
            { id: { not: productId } },
            { id: { notIn: existingIds } },
          ],
        },
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          comparePrice: true,
          isNew: true,
          inStock: true,
          images: {
            select: { url: true, alt: true },
            take: 1,
            orderBy: { position: "asc" },
          },
          category: {
            select: { name: true },
          },
        },
        orderBy: [
          { featured: "desc" },
          { createdAt: "desc" },
        ],
        take: limit - recommendedProducts.length,
      });

      recommendedProducts = [...recommendedProducts, ...categoryProducts];
    }

    // Format the response
    const formattedProducts = recommendedProducts.map((product) => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: Number(product.price),
      comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
      isNew: product.isNew,
      inStock: product.inStock,
      images: product.images,
      category: product.category,
    }));

    return NextResponse.json({ products: formattedProducts });
  } catch (error) {
    console.error("Recommendations error:", error);
    return NextResponse.json(
      { error: "Failed to get recommendations" },
      { status: 500 }
    );
  }
}
