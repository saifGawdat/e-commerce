import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET - Get usage history for a coupon
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    // Verify coupon exists
    const coupon = await prisma.coupon.findUnique({
      where: { id },
      select: { id: true, code: true, name: true, usageCount: true },
    });

    if (!coupon) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    // Get usage records with pagination
    const [usages, total] = await Promise.all([
      prisma.couponUsage.findMany({
        where: { couponId: id },
        include: {
          order: {
            select: {
              id: true,
              orderNumber: true,
              total: true,
              status: true,
              createdAt: true,
              user: {
                select: { name: true, email: true },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.couponUsage.count({ where: { couponId: id } }),
    ]);

    // Calculate total discount given
    const discountAgg = await prisma.couponUsage.aggregate({
      where: { couponId: id },
      _sum: { discount: true },
    });

    return NextResponse.json({
      coupon,
      usages,
      totalDiscount: Number(discountAgg._sum.discount || 0),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Coupon usage error:", error);
    return NextResponse.json(
      { error: "Failed to fetch usage history" },
      { status: 500 }
    );
  }
}
