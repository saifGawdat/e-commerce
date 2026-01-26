export const dynamic = "force-dynamic";

import prisma from "@/lib/prisma";
import { CouponForm } from "../coupon-form";

async function getFormData() {
  const [products, categories, collections] = await Promise.all([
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

  return { products, categories, collections };
}

export default async function NewCouponPage() {
  const { products, categories, collections } = await getFormData();

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-heading mb-6">Create New Coupon</h1>
      <CouponForm
        products={products}
        categories={categories}
        collections={collections}
      />
    </div>
  );
}
