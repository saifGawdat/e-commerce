export const dynamic = "force-dynamic";

import Link from "next/link";
import Image from "next/image";
import prisma from "@/lib/prisma";
import { Plus, Layers, Edit, Trash2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeleteCollectionButton } from "./delete-button";

async function getCollections() {
  return prisma.collection.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { products: true },
      },
    },
  });
}

export default async function CollectionsPage() {
  const collections = await getCollections();

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-heading">Collections</h1>
          <p className="text-gray-500 mt-1">
            Manage curated collections ({collections.length} collections)
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/collections/new">
            <Plus className="w-4 h-4 mr-2" />
            Add Collection
          </Link>
        </Button>
      </div>

      {/* Collections Grid */}
      {collections.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((collection) => (
            <div
              key={collection.id}
              className="bg-white rounded-lg border border-gray-200 overflow-hidden"
            >
              <div className="aspect-video relative bg-gray-100">
                {collection.image ? (
                  <Image
                    src={collection.image}
                    alt={collection.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Layers className="w-12 h-12 text-gray-300" />
                  </div>
                )}
                {collection.featured && (
                  <span className="absolute top-3 left-3 px-2 py-1 bg-gold text-white text-xs flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    Featured
                  </span>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-medium mb-1">{collection.name}</h3>
                {collection.nameAr && (
                  <p className="text-sm text-gray-500 mb-2" dir="rtl">
                    {collection.nameAr}
                  </p>
                )}
                <p className="text-sm text-gray-500 mb-4">
                  {collection._count.products} products
                </p>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/collections/${collection.id}`}
                    className="flex-1"
                  >
                    <Button variant="outline" fullWidth size="sm">
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  </Link>
                  <DeleteCollectionButton
                    collectionId={collection.id}
                    collectionName={collection.name}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <Layers className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No collections yet</h3>
          <p className="text-gray-500 mb-6">
            Create collections to showcase curated product groups.
          </p>
          <Button asChild>
            <Link href="/admin/collections/new">
              <Plus className="w-4 h-4 mr-2" />
              Add Collection
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
