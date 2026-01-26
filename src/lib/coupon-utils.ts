import { nanoid } from "nanoid";
import type { Coupon, DiscountType, CouponScope } from "@prisma/client";
import type {
  CouponCartItem,
  CouponValidationResult,
  CouponWithTargets,
} from "@/types/coupon";

/**
 * Generate a unique coupon code
 */
export function generateCouponCode(prefix = ""): string {
  const code = nanoid(8).toUpperCase();
  return prefix ? `${prefix}-${code}` : code;
}

/**
 * Generate a recovery-specific coupon code
 */
export function generateRecoveryCouponCode(): string {
  return `RECOVER-${nanoid(6).toUpperCase()}`;
}

/**
 * Format discount value for display
 */
export function formatDiscount(type: DiscountType, value: number): string {
  switch (type) {
    case "PERCENTAGE":
      return `${value}%`;
    case "FIXED_AMOUNT":
      return `E£${value.toFixed(0)}`;
    case "FREE_SHIPPING":
      return "Free Shipping";
    default:
      return String(value);
  }
}

/**
 * Check if a coupon is currently valid based on dates
 */
export function isCouponDateValid(coupon: Coupon): boolean {
  const now = new Date();

  if (coupon.startDate && new Date(coupon.startDate) > now) {
    return false;
  }

  if (coupon.endDate && new Date(coupon.endDate) < now) {
    return false;
  }

  return true;
}

/**
 * Check if coupon has reached usage limits
 */
export function isCouponUsageLimitReached(
  coupon: Coupon,
  currentUsageCount: number
): boolean {
  if (coupon.maxUsageTotal && currentUsageCount >= coupon.maxUsageTotal) {
    return true;
  }
  return false;
}

/**
 * Check if a user has exceeded per-user limit
 */
export function isUserUsageLimitReached(
  coupon: Coupon,
  userUsageCount: number
): boolean {
  if (coupon.maxUsagePerUser && userUsageCount >= coupon.maxUsagePerUser) {
    return true;
  }
  return false;
}

/**
 * Check if order meets minimum amount requirement
 */
export function meetsMinimumOrderAmount(
  coupon: Coupon,
  subtotal: number
): boolean {
  if (coupon.minOrderAmount && subtotal < Number(coupon.minOrderAmount)) {
    return false;
  }
  return true;
}

/**
 * Get eligible items based on coupon scope
 */
export function getEligibleItems(
  coupon: CouponWithTargets,
  items: CouponCartItem[]
): CouponCartItem[] {
  switch (coupon.scope) {
    case "ORDER":
      return items;

    case "PRODUCT":
      const targetProductIds = coupon.productTargets.map((t) => t.productId);
      return items.filter((item) => targetProductIds.includes(item.productId));

    case "CATEGORY":
      const targetCategoryIds = coupon.categoryTargets.map((t) => t.categoryId);
      return items.filter((item) => targetCategoryIds.includes(item.categoryId));

    case "COLLECTION":
      const targetCollectionIds = coupon.collectionTargets.map(
        (t) => t.collectionId
      );
      return items.filter((item) =>
        item.collectionIds?.some((id) => targetCollectionIds.includes(id))
      );

    default:
      return items;
  }
}

/**
 * Calculate the eligible subtotal for discount
 */
export function calculateEligibleSubtotal(items: CouponCartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

/**
 * Calculate the discount amount based on coupon type
 */
export function calculateDiscount(
  coupon: Coupon,
  eligibleSubtotal: number,
  fullSubtotal: number
): number {
  switch (coupon.discountType) {
    case "PERCENTAGE":
      return eligibleSubtotal * (Number(coupon.discountValue) / 100);

    case "FIXED_AMOUNT":
      // Fixed amount discount, but not more than the subtotal
      return Math.min(Number(coupon.discountValue), fullSubtotal);

    case "FREE_SHIPPING":
      // Free shipping doesn't affect the subtotal directly
      return 0;

    default:
      return 0;
  }
}

/**
 * Main validation function - validates a coupon against cart and user
 */
export async function validateCoupon(
  coupon: CouponWithTargets | null,
  items: CouponCartItem[],
  subtotal: number,
  email: string,
  userUsageCount: number,
  isRecoveryContext: boolean = false
): Promise<CouponValidationResult> {
  // Coupon not found
  if (!coupon) {
    return {
      valid: false,
      error: "Invalid coupon code",
      discount: 0,
      freeShipping: false,
    };
  }

  // Coupon is inactive
  if (!coupon.isActive) {
    return {
      valid: false,
      error: "This coupon is no longer active",
      discount: 0,
      freeShipping: false,
    };
  }

  // Recovery-only coupon used in non-recovery context
  if (coupon.isRecoveryOnly && !isRecoveryContext) {
    return {
      valid: false,
      error: "This coupon is only valid for cart recovery",
      discount: 0,
      freeShipping: false,
    };
  }

  // Date validation
  if (!isCouponDateValid(coupon)) {
    const now = new Date();
    if (coupon.startDate && new Date(coupon.startDate) > now) {
      return {
        valid: false,
        error: "This coupon is not yet active",
        discount: 0,
        freeShipping: false,
      };
    }
    return {
      valid: false,
      error: "This coupon has expired",
      discount: 0,
      freeShipping: false,
    };
  }

  // Total usage limit
  if (isCouponUsageLimitReached(coupon, coupon.usageCount)) {
    return {
      valid: false,
      error: "This coupon has reached its usage limit",
      discount: 0,
      freeShipping: false,
    };
  }

  // Per-user usage limit
  if (isUserUsageLimitReached(coupon, userUsageCount)) {
    return {
      valid: false,
      error: "You have already used this coupon",
      discount: 0,
      freeShipping: false,
    };
  }

  // Minimum order amount
  if (!meetsMinimumOrderAmount(coupon, subtotal)) {
    return {
      valid: false,
      error: `Minimum order amount of E£${Number(coupon.minOrderAmount).toFixed(0)} required`,
      discount: 0,
      freeShipping: false,
    };
  }

  // Get eligible items based on scope
  const eligibleItems = getEligibleItems(coupon, items);

  // No eligible items for scoped coupons
  if (eligibleItems.length === 0 && coupon.scope !== "ORDER") {
    return {
      valid: false,
      error: "No items in your cart are eligible for this coupon",
      discount: 0,
      freeShipping: false,
    };
  }

  // Calculate discount
  const eligibleSubtotal = calculateEligibleSubtotal(eligibleItems);
  const discount = calculateDiscount(coupon, eligibleSubtotal, subtotal);
  const freeShipping = coupon.discountType === "FREE_SHIPPING";

  return {
    valid: true,
    coupon,
    discount: Math.round(discount * 100) / 100,
    freeShipping,
    eligibleItems,
    eligibleSubtotal,
  };
}

/**
 * Validate coupon code format
 */
export function isValidCouponCodeFormat(code: string): boolean {
  // Allow alphanumeric characters, hyphens, and underscores
  // Min 4 chars, max 20 chars
  const regex = /^[A-Z0-9_-]{4,20}$/i;
  return regex.test(code);
}

/**
 * Sanitize coupon code input
 */
export function sanitizeCouponCode(code: string): string {
  return code.trim().toUpperCase();
}
