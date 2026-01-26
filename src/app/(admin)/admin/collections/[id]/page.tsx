import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { CollectionForm } from "../collection-form";

interface EditCollectionPageProps {
  params: Promise<{ id: string }>;
}

async function getCollection(id: string) {
  return prisma.collection.findUnique({
    where: { id },
  });
}

export default async function EditCollectionPage({ params }: EditCollectionPageProps) {
  const { id } = await params;
  const collection = await getCollection(id);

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
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-heading">Edit Collection</h1>
        <p className="text-gray-500 mt-1">Update collection details.</p>
      </div>

      <CollectionForm initialData={initialData} />
    </div>
  );
}
