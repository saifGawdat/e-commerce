import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") || "week";
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    // Calculate date range
    let dateFrom: Date;
    const dateTo = new Date();

    if (startDate && endDate) {
      dateFrom = new Date(startDate);
      dateTo.setTime(new Date(endDate).getTime());
      dateTo.setHours(23, 59, 59, 999);
    } else {
      switch (period) {
        case "day":
          dateFrom = new Date();
          dateFrom.setHours(0, 0, 0, 0);
          break;
        case "week":
          dateFrom = new Date();
          dateFrom.setDate(dateFrom.getDate() - 7);
          break;
        case "month":
          dateFrom = new Date();
          dateFrom.setMonth(dateFrom.getMonth() - 1);
          break;
        case "year":
          dateFrom = new Date();
          dateFrom.setFullYear(dateFrom.getFullYear() - 1);
          break;
        default:
          dateFrom = new Date();
          dateFrom.setDate(dateFrom.getDate() - 7);
      }
    }

    // Get total views
    const totalViews = await prisma.productView.count({
      where: {
        createdAt: { gte: dateFrom, lte: dateTo },
      },
    });

    // Get unique visitors (by userId or sessionId)
    const uniqueVisitors = await prisma.productView.groupBy({
      by: ["userId", "sessionId"],
      where: {
        createdAt: { gte: dateFrom, lte: dateTo },
      },
    });

    // Get total clicks by action
    const clicksByAction = await prisma.productClick.groupBy({
      by: ["action"],
      where: {
        createdAt: { gte: dateFrom, lte: dateTo },
      },
      _count: true,
    });

    // Get top viewed products
    const topViewedProducts = await prisma.productView.groupBy({
      by: ["productId"],
      where: {
        createdAt: { gte: dateFrom, lte: dateTo },
      },
      _count: {
        productId: true,
      },
      orderBy: {
        _count: {
          productId: "desc",
        },
      },
      take: 10,
    });

    // Fetch product details for top viewed
    const topProductIds = topViewedProducts.map((p) => p.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: topProductIds } },
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        images: { take: 1 },
      },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));

    const topProducts = topViewedProducts.map((item) => ({
      product: productMap.get(item.productId),
      views: item._count.productId,
    }));

    // Get views by source
    const viewsBySource = await prisma.productView.groupBy({
      by: ["source"],
      where: {
        createdAt: { gte: dateFrom, lte: dateTo },
      },
      _count: true,
    });

    // Get daily views for chart
    const dailyViews = await prisma.$queryRaw<{ date: Date; count: bigint }[]>`
      SELECT DATE(createdAt) as date, COUNT(*) as count
      FROM ProductView
      WHERE createdAt >= ${dateFrom} AND createdAt <= ${dateTo}
      GROUP BY DATE(createdAt)
      ORDER BY date ASC
    `;

    return NextResponse.json({
      stats: {
        totalViews,
        uniqueVisitors: uniqueVisitors.length,
        addToCartClicks: clicksByAction.find((c) => c.action === "add_to_cart")?._count || 0,
        addToWishlistClicks: clicksByAction.find((c) => c.action === "add_to_wishlist")?._count || 0,
        buyNowClicks: clicksByAction.find((c) => c.action === "buy_now")?._count || 0,
      },
      topProducts,
      viewsBySource: viewsBySource.map((v) => ({
        source: v.source || "direct",
        count: v._count,
      })),
      dailyViews: dailyViews.map((d) => ({
        date: d.date,
        count: Number(d.count),
      })),
      period: {
        from: dateFrom,
        to: dateTo,
      },
    });
  } catch (error) {
    console.error("Get analytics error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
