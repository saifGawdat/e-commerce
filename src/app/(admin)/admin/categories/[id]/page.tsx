import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { CategoryForm } from "../category-form";

interface EditCategoryPageProps {
  params: Promise<{ id: string }>;
}

async function getCategory(id: string) {
  return prisma.category.findUnique({
    where: { id },
  });
}

export default async function EditCategoryPage({ params }: EditCategoryPageProps) {
  const { id } = await params;
  const category = await getCategory(id);

  if (!category) {
    notFound();
  }

  const initialData = {
    id: category.id,
    name: category.name,
    nameAr: category.nameAr || undefined,
    slug: category.slug,
    description: category.description || undefined,
    image: category.image || undefined,
    position: category.position,
    // SEO fields
    metaTitle: category.metaTitle || undefined,
    metaDescription: category.metaDescription || undefined,
    metaKeywords: category.metaKeywords || undefined,
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-heading">Edit Category</h1>
        <p className="text-gray-500 mt-1">Update category details.</p>
      </div>

      <CategoryForm initialData={initialData} />
    </div>
  );
}
