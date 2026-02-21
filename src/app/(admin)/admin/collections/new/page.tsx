export const dynamic = "force-dynamic";

import prisma from "@/lib/prisma";
import { CollectionForm } from "../collection-form";

async function getProducts() {
  return prisma.product.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      price: true,
      images: {
        take: 1,
        orderBy: { position: "asc" },
        select: { url: true },
      },
      category: {
        select: { name: true },
      },
    },
  });
}

export default async function NewCollectionPage() {
  const products = await getProducts();

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-heading">Add New Collection</h1>
        <p className="text-gray-500 mt-1">
          Create a curated collection to showcase products.
        </p>
      </div>

      <CollectionForm products={products.map((p) => ({ ...p, price: Number(p.price) }))} />
    </div>
  );
}
