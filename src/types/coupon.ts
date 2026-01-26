import type {
  Coupon as PrismaCoupon,
  CouponProduct,
  CouponCategory,
  CouponCollection,
  CouponUsage,
  DiscountType,
  CouponScope,
  Product,
  Category,
  Collection,
} from "@prisma/client";

// Re-export Prisma enums for convenience
export type { DiscountType, CouponScope };

// Extended Coupon with relations
export type CouponWithTargets = PrismaCoupon & {
  productTargets: (CouponProduct & { product: Product })[];
  categoryTargets: (CouponCategory & { category: Category })[];
  collectionTargets: (CouponCollection & { collection: Collection })[];
};

export type CouponWithUsages = PrismaCoupon & {
  usages: CouponUsage[];
  _count?: {
    usages: number;
  };
};

export type CouponFull = PrismaCoupon & {
  productTargets: (CouponProduct & { product: Product })[];
  categoryTargets: (CouponCategory & { category: Category })[];
  collectionTargets: (CouponCollection & { collection: Collection })[];
  usages: CouponUsage[];
  _count?: {
    usages: number;
    abandonedCarts: number;
  };
};

// Cart item for validation
export interface CouponCartItem {
  productId: string;
  categoryId: string;
  collectionIds?: string[];
  price: number;
  quantity: number;
  name?: string;
}

// Validation result
export interface CouponValidationResult {
  valid: boolean;
  error?: string;
  coupon?: PrismaCoupon;
  discount: number;
  freeShipping: boolean;
  eligibleItems?: CouponCartItem[];
  eligibleSubtotal?: number;
}

// Form data for creating/updating coupons
export interface CouponFormData {
  code: string;
  name: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  scope: CouponScope;
  productIds?: string[];
  categoryIds?: string[];
  collectionIds?: string[];
  maxUsageTotal?: number | null;
  maxUsagePerUser?: number;
  minOrderAmount?: number | null;
  startDate: Date | string;
  endDate?: Date | string | null;
  isActive: boolean;
  isRecoveryOnly: boolean;
}

// API response types
export interface CouponListItem {
  id: string;
  code: string;
  name: string;
  discountType: DiscountType;
  discountValue: number;
  scope: CouponScope;
  isActive: boolean;
  isRecoveryOnly: boolean;
  usageCount: number;
  maxUsageTotal: number | null;
  startDate: string;
  endDate: string | null;
  createdAt: string;
}

export interface CouponStats {
  totalCoupons: number;
  activeCoupons: number;
  totalUsages: number;
  totalDiscountGiven: number;
}

// Coupon validation request
export interface ValidateCouponRequest {
  code: string;
  items: CouponCartItem[];
  subtotal: number;
  email: string;
}

// Coupon validation response
export interface ValidateCouponResponse {
  valid: boolean;
  error?: string;
  discount: number;
  freeShipping: boolean;
  couponId?: string;
  couponCode?: string;
  discountType?: DiscountType;
}

// Session storage coupon data
export interface AppliedCoupon {
  code: string;
  discount: number;
  freeShipping: boolean;
  discountType: DiscountType;
  autoApply?: boolean;
}
