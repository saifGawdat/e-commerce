export const dynamic = "force-dynamic";

import prisma from "@/lib/prisma";
import { FlashSaleForm } from "../flash-sale-form";

async function getProducts() {
  const products = await prisma.product.findMany({
    where: { inStock: true },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      price: true,
      images: {
        take: 1,
        orderBy: { position: "asc" },
        select: { url: true },
      },
    },
  });

  return products.map((p) => ({
    id: p.id,
    name: p.name,
    price: Number(p.price),
    image: p.images[0]?.url,
  }));
}

export default async function NewFlashSalePage() {
  const products = await getProducts();

  return (
    <div>
      <h1 className="text-2xl font-heading mb-8">Create Flash Sale</h1>
      <FlashSaleForm products={products} />
    </div>
  );
}
