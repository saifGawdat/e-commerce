import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { generateCouponCode, sanitizeCouponCode } from "@/lib/coupon-utils";

// GET - List all coupons with stats
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const active = searchParams.get("active");
    const recoveryOnly = searchParams.get("recoveryOnly");
    const search = searchParams.get("search");

    const where: Record<string, unknown> = {};

    if (active === "true") {
      where.isActive = true;
    } else if (active === "false") {
      where.isActive = false;
    }

    if (recoveryOnly === "true") {
      where.isRecoveryOnly = true;
    } else if (recoveryOnly === "false") {
      where.isRecoveryOnly = false;
    }

    if (search) {
      where.OR = [
        { code: { contains: search } },
        { name: { contains: search } },
      ];
    }

    const coupons = await prisma.coupon.findMany({
      where,
      include: {
        _count: {
          select: {
            usages: true,
            abandonedCarts: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Calculate stats
    const totalCoupons = await prisma.coupon.count();
    const activeCoupons = await prisma.coupon.count({ where: { isActive: true } });
    const usageAgg = await prisma.couponUsage.aggregate({
      _sum: { discount: true },
      _count: true,
    });

    const stats = {
      totalCoupons,
      activeCoupons,
      totalUsages: usageAgg._count,
      totalDiscountGiven: Number(usageAgg._sum.discount || 0),
    };

    return NextResponse.json({ coupons, stats });
  } catch (error) {
    console.error("Coupon list error:", error);
    return NextResponse.json(
      { error: "Failed to fetch coupons" },
      { status: 500 }
    );
  }
}

// POST - Create a new coupon
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const {
      code,
      name,
      description,
      discountType,
      discountValue,
      scope,
      productIds,
      categoryIds,
      collectionIds,
      maxUsageTotal,
      maxUsagePerUser,
      minOrderAmount,
      startDate,
      endDate,
      isActive,
      isRecoveryOnly,
    } = body;

    // Generate code if not provided
    const couponCode = code
      ? sanitizeCouponCode(code)
      : generateCouponCode(isRecoveryOnly ? "RECOVER" : "");

    // Check if code is unique
    const existing = await prisma.coupon.findUnique({
      where: { code: couponCode },
    });

    if (existing) {
      return NextResponse.json(
        { error: "A coupon with this code already exists" },
        { status: 400 }
      );
    }

    // Create coupon with targets
    const coupon = await prisma.coupon.create({
      data: {
        code: couponCode,
        name,
        description,
        discountType,
        discountValue,
        scope: scope || "ORDER",
        maxUsageTotal: maxUsageTotal || null,
        maxUsagePerUser: maxUsagePerUser ?? 1,
        minOrderAmount: minOrderAmount || null,
        startDate: startDate ? new Date(startDate) : new Date(),
        endDate: endDate ? new Date(endDate) : null,
        isActive: isActive ?? true,
        isRecoveryOnly: isRecoveryOnly ?? false,
        // Create target relations
        productTargets:
          scope === "PRODUCT" && productIds?.length
            ? {
                create: productIds.map((productId: string) => ({ productId })),
              }
            : undefined,
        categoryTargets:
          scope === "CATEGORY" && categoryIds?.length
            ? {
                create: categoryIds.map((categoryId: string) => ({ categoryId })),
              }
            : undefined,
        collectionTargets:
          scope === "COLLECTION" && collectionIds?.length
            ? {
                create: collectionIds.map((collectionId: string) => ({
                  collectionId,
                })),
              }
            : undefined,
      },
      include: {
        productTargets: { include: { product: true } },
        categoryTargets: { include: { category: true } },
        collectionTargets: { include: { collection: true } },
      },
    });

    return NextResponse.json({ success: true, coupon });
  } catch (error) {
    console.error("Coupon creation error:", error);
    return NextResponse.json(
      { error: "Failed to create coupon" },
      { status: 500 }
    );
  }
}
