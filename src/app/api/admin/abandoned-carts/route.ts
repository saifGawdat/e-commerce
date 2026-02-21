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
    const status = searchParams.get("status") || "all";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    const where = status !== "all" ? { status } : {};

    const [carts, total] = await Promise.all([
      prisma.abandonedCart.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          coupon: {
            select: {
              id: true,
              code: true,
              name: true,
              discountType: true,
              discountValue: true,
            },
          },
        },
      }),
      prisma.abandonedCart.count({ where }),
    ]);

    // Get summary stats
    const stats = await prisma.abandonedCart.groupBy({
      by: ["status"],
      _count: true,
      _sum: {
        totalValue: true,
      },
    });

    return NextResponse.json({
      carts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      stats: {
        active: stats.find((s) => s.status === "ACTIVE")?._count || 0,
        notified: stats.find((s) => s.status === "NOTIFIED")?._count || 0,
        recovered: stats.find((s) => s.status === "RECOVERED")?._count || 0,
        expired: stats.find((s) => s.status === "EXPIRED")?._count || 0,
        totalActiveValue: Number(stats.find((s) => s.status === "ACTIVE")?._sum.totalValue || 0),
        totalRecoveredValue: Number(stats.find((s) => s.status === "RECOVERED")?._sum.totalValue || 0),
      },
    });
  } catch (error) {
    console.error("Get abandoned carts error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
