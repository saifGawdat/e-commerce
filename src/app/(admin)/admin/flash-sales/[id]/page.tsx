export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { format } from "date-fns";
import { FlashSaleForm } from "../flash-sale-form";

interface EditFlashSalePageProps {
  params: Promise<{ id: string }>;
}

async function getFlashSale(id: string) {
  const flashSale = await prisma.flashSale.findUnique({
    where: { id },
    include: {
      products: {
        orderBy: { position: "asc" },
        select: { productId: true },
      },
    },
  });

  if (!flashSale) return null;

  return {
    id: flashSale.id,
    name: flashSale.name,
    nameAr: flashSale.nameAr || "",
    title: flashSale.title,
    titleAr: flashSale.titleAr || "",
    description: flashSale.description || "",
    descriptionAr: flashSale.descriptionAr || "",
    discountType: flashSale.discountType as "PERCENTAGE" | "FIXED_AMOUNT",
    discountValue: Number(flashSale.discountValue),
    startDate: format(flashSale.startDate, "yyyy-MM-dd'T'HH:mm"),
    endDate: format(flashSale.endDate, "yyyy-MM-dd'T'HH:mm"),
    isActive: flashSale.isActive,
    priority: flashSale.priority,
    bannerImage: flashSale.bannerImage || "",
    productIds: flashSale.products.map((p) => p.productId),
  };
}

async function getProducts() {
  const products = await prisma.product.findMany({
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

export default async function EditFlashSalePage({
  params,
}: EditFlashSalePageProps) {
  const { id } = await params;
  const [flashSale, products] = await Promise.all([
    getFlashSale(id),
    getProducts(),
  ]);

  if (!flashSale) {
    notFound();
  }

  return (
    <div>
      <h1 className="text-2xl font-heading mb-8">Edit Flash Sale</h1>
      <FlashSaleForm initialData={flashSale} products={products} />
    </div>
  );
}
