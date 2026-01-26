import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  validateCoupon,
  sanitizeCouponCode,
} from "@/lib/coupon-utils";
import type { CouponCartItem, CouponWithTargets } from "@/types/coupon";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, items, subtotal, email, isRecoveryContext } = body;

    if (!code) {
      return NextResponse.json(
        { valid: false, error: "Coupon code is required", discount: 0, freeShipping: false },
        { status: 400 }
      );
    }

    if (!items?.length) {
      return NextResponse.json(
        { valid: false, error: "Cart is empty", discount: 0, freeShipping: false },
        { status: 400 }
      );
    }

    const sanitizedCode = sanitizeCouponCode(code);

    // Fetch coupon with all target relations
    const coupon = await prisma.coupon.findUnique({
      where: { code: sanitizedCode },
      include: {
        productTargets: { include: { product: true } },
        categoryTargets: { include: { category: true } },
        collectionTargets: { include: { collection: true } },
      },
    });

    // Get user's previous usage count for this coupon
    let userUsageCount = 0;
    if (coupon && email) {
      userUsageCount = await prisma.couponUsage.count({
        where: {
          couponId: coupon.id,
          email: email.toLowerCase(),
        },
      });
    }

    // Enrich items with category/collection data if needed for scoped coupons
    let enrichedItems: CouponCartItem[] = items;

    if (coupon && (coupon.scope === "CATEGORY" || coupon.scope === "COLLECTION")) {
      // Fetch product details for category/collection validation
      const productIds = items.map((item: { productId: string }) => item.productId);
      const products = await prisma.product.findMany({
        where: { id: { in: productIds } },
        include: {
          collections: {
            select: { collectionId: true },
          },
        },
      });

      const productMap = new Map(products.map((p) => [p.id, p]));

      enrichedItems = items.map((item: CouponCartItem) => {
        const product = productMap.get(item.productId);
        return {
          ...item,
          categoryId: product?.categoryId || item.categoryId,
          collectionIds: product?.collections.map((c) => c.collectionId) || item.collectionIds || [],
        };
      });
    }

    // Validate coupon
    const result = await validateCoupon(
      coupon as CouponWithTargets | null,
      enrichedItems,
      subtotal,
      email,
      userUsageCount,
      isRecoveryContext
    );

    if (!result.valid) {
      return NextResponse.json({
        valid: false,
        error: result.error,
        discount: 0,
        freeShipping: false,
      });
    }

    return NextResponse.json({
      valid: true,
      discount: result.discount,
      freeShipping: result.freeShipping,
      couponId: coupon?.id,
      couponCode: coupon?.code,
      discountType: coupon?.discountType,
    });
  } catch (error) {
    console.error("Coupon validation error:", error);
    return NextResponse.json(
      { valid: false, error: "Failed to validate coupon", discount: 0, freeShipping: false },
      { status: 500 }
    );
  }
}
