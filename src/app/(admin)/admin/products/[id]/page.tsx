import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { ProductForm } from "../product-form";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

async function getProduct(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: {
      images: {
        orderBy: { position: "asc" },
      },
    },
  });
}

async function getCategories() {
  return prisma.category.findMany({
    orderBy: { position: "asc" },
  });
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getProduct(id),
    getCategories(),
  ]);

  if (!product) {
    notFound();
  }

  const initialData = {
    id: product.id,
    name: product.name,
    nameAr: product.nameAr || undefined,
    slug: product.slug,
    description: product.description,
    descriptionAr: product.descriptionAr || undefined,
    price: Number(product.price),
    comparePrice: product.comparePrice ? Number(product.comparePrice) : undefined,
    sku: product.sku || undefined,
    material: product.material || undefined,
    materialAr: product.materialAr || undefined,
    weight: product.weight || undefined,
    dimensions: product.dimensions || undefined,
    inStock: product.inStock,
    stockQuantity: product.stockQuantity,
    featured: product.featured,
    isNew: product.isNew,
    categoryId: product.categoryId,
    // SEO
    metaTitle: product.metaTitle || undefined,
    metaDescription: product.metaDescription || undefined,
    metaKeywords: product.metaKeywords || undefined,
    images: product.images.map((img) => ({
      id: img.id,
      url: img.url,
      alt: img.alt || undefined,
    })),
  };

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-heading">Edit Product</h1>
        <p className="text-gray-500 mt-1">Update product details.</p>
      </div>

      <ProductForm categories={categories} initialData={initialData} />
    </div>
  );
}
