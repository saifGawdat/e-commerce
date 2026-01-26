export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { format } from "date-fns";
import { CouponForm } from "../coupon-form";

async function getCouponData(id: string) {
  const [coupon, products, categories, collections] = await Promise.all([
    prisma.coupon.findUnique({
      where: { id },
      include: {
        productTargets: { select: { productId: true } },
        categoryTargets: { select: { categoryId: true } },
        collectionTargets: { select: { collectionId: true } },
      },
    }),
    prisma.product.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.collection.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return { coupon, products, categories, collections };
}

export default async function EditCouponPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { coupon, products, categories, collections } = await getCouponData(id);

  if (!coupon) {
    notFound();
  }

  // Transform coupon data for form
  const initialData = {
    id: coupon.id,
    code: coupon.code,
    name: coupon.name,
    description: coupon.description || "",
    discountType: coupon.discountType,
    discountValue: Number(coupon.discountValue),
    scope: coupon.scope,
    productIds: coupon.productTargets.map((t) => t.productId),
    categoryIds: coupon.categoryTargets.map((t) => t.categoryId),
    collectionIds: coupon.collectionTargets.map((t) => t.collectionId),
    maxUsageTotal: coupon.maxUsageTotal,
    maxUsagePerUser: coupon.maxUsagePerUser ?? 1,
    minOrderAmount: coupon.minOrderAmount ? Number(coupon.minOrderAmount) : null,
    startDate: format(new Date(coupon.startDate), "yyyy-MM-dd'T'HH:mm"),
    endDate: coupon.endDate
      ? format(new Date(coupon.endDate), "yyyy-MM-dd'T'HH:mm")
      : null,
    isActive: coupon.isActive,
    isRecoveryOnly: coupon.isRecoveryOnly,
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-heading mb-6">Edit Coupon</h1>
      <CouponForm
        initialData={initialData}
        products={products}
        categories={categories}
        collections={collections}
      />
    </div>
  );
}
