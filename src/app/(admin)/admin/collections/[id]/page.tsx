import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { CollectionForm } from "../collection-form";

interface EditCollectionPageProps {
  params: Promise<{ id: string }>;
}

async function getCollection(id: string) {
  return prisma.collection.findUnique({
    where: { id },
    include: {
      products: {
        select: { productId: true },
      },
    },
  });
}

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

export default async function EditCollectionPage({ params }: EditCollectionPageProps) {
  const { id } = await params;
  const [collection, products] = await Promise.all([
    getCollection(id),
    getProducts(),
  ]);

  if (!collection) {
    notFound();
  }

  const initialData = {
    id: collection.id,
    name: collection.name,
    nameAr: collection.nameAr || undefined,
    slug: collection.slug,
    description: collection.description || undefined,
    descriptionAr: collection.descriptionAr || undefined,
    image: collection.image || undefined,
    featured: collection.featured,
    // SEO fields
    metaTitle: collection.metaTitle || undefined,
    metaDescription: collection.metaDescription || undefined,
    metaKeywords: collection.metaKeywords || undefined,
    productIds: collection.products.map((p) => p.productId),
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-heading">Edit Collection</h1>
        <p className="text-gray-500 mt-1">Update collection details.</p>
      </div>

      <CollectionForm
        products={products.map((p) => ({ ...p, price: Number(p.price) }))}
        initialData={initialData}
      />
    </div>
  );
}
