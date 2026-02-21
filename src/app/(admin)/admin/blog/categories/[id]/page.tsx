export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { CategoryForm } from "../category-form";

interface EditBlogCategoryPageProps {
  params: Promise<{ id: string }>;
}

async function getCategory(id: string) {
  const category = await prisma.blogCategory.findUnique({
    where: { id },
  });

  if (!category) return null;

  return {
    id: category.id,
    name: category.name,
    nameAr: category.nameAr || "",
    slug: category.slug,
    description: category.description || "",
    descriptionAr: category.descriptionAr || "",
    image: category.image || "",
    position: category.position,
  };
}

export default async function EditBlogCategoryPage({
  params,
}: EditBlogCategoryPageProps) {
  const { id } = await params;
  const category = await getCategory(id);

  if (!category) {
    notFound();
  }

  return (
    <div>
      <h1 className="text-2xl font-heading mb-8">Edit Blog Category</h1>
      <CategoryForm initialData={category} />
    </div>
  );
}
