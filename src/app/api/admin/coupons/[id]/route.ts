import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { sanitizeCouponCode } from "@/lib/coupon-utils";

// GET - Get a single coupon with full details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const coupon = await prisma.coupon.findUnique({
      where: { id },
      include: {
        productTargets: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                price: true,
                images: { take: 1, select: { url: true } },
              },
            },
          },
        },
        categoryTargets: {
          include: {
            category: {
              select: { id: true, name: true, slug: true },
            },
          },
        },
        collectionTargets: {
          include: {
            collection: {
              select: { id: true, name: true, slug: true },
            },
          },
        },
        _count: {
          select: {
            usages: true,
            abandonedCarts: true,
          },
        },
      },
    });

    if (!coupon) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    return NextResponse.json({ coupon });
  } catch (error) {
    console.error("Get coupon error:", error);
    return NextResponse.json(
      { error: "Failed to fetch coupon" },
      { status: 500 }
    );
  }
}

// PUT - Update a coupon
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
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

    // Check if coupon exists
    const existingCoupon = await prisma.coupon.findUnique({
      where: { id },
    });

    if (!existingCoupon) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    const couponCode = code ? sanitizeCouponCode(code) : existingCoupon.code;

    // Check code uniqueness if changed
    if (couponCode !== existingCoupon.code) {
      const codeExists = await prisma.coupon.findUnique({
        where: { code: couponCode },
      });

      if (codeExists) {
        return NextResponse.json(
          { error: "A coupon with this code already exists" },
          { status: 400 }
        );
      }
    }

    // Delete old target relations
    await prisma.$transaction([
      prisma.couponProduct.deleteMany({ where: { couponId: id } }),
      prisma.couponCategory.deleteMany({ where: { couponId: id } }),
      prisma.couponCollection.deleteMany({ where: { couponId: id } }),
    ]);

    // Update coupon with new targets
    const coupon = await prisma.coupon.update({
      where: { id },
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
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : null,
        isActive: isActive ?? true,
        isRecoveryOnly: isRecoveryOnly ?? false,
        // Create new target relations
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
    console.error("Coupon update error:", error);
    return NextResponse.json(
      { error: "Failed to update coupon" },
      { status: 500 }
    );
  }
}

// DELETE - Delete a coupon
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Check if coupon has usages
    const coupon = await prisma.coupon.findUnique({
      where: { id },
      include: { _count: { select: { usages: true } } },
    });

    if (!coupon) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    if (coupon._count.usages > 0) {
      // Soft delete - just deactivate
      await prisma.coupon.update({
        where: { id },
        data: { isActive: false },
      });

      return NextResponse.json({
        success: true,
        message: "Coupon deactivated (has usage history)",
      });
    }

    // Hard delete if no usages
    await prisma.coupon.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Coupon deletion error:", error);
    return NextResponse.json(
      { error: "Failed to delete coupon" },
      { status: 500 }
    );
  }
}
