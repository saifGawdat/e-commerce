export const dynamic = "force-dynamic";

import prisma from "@/lib/prisma";
import { ProductForm } from "../product-form";

async function getCategories() {
  return prisma.category.findMany({
    orderBy: { position: "asc" },
  });
}

export default async function NewProductPage() {
  const categories = await getCategories();

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-heading">Add New Product</h1>
        <p className="text-gray-500 mt-1">
          Create a new product for your catalog.
        </p>
      </div>

      <ProductForm categories={categories} />
    </div>
  );
}
