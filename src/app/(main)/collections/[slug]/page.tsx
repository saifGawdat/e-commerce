import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import prisma from "@/lib/prisma";
import { ProductGrid } from "@/components/shop/product-grid";

interface CollectionPageProps {
  params: Promise<{ slug: string }>;
}

async function getCollection(slug: string) {
  return prisma.collection.findUnique({
    where: { slug },
    include: {
      products: {
        orderBy: { position: "asc" },
        include: {
          product: {
            include: {
              images: {
                orderBy: { position: "asc" },
              },
              category: {
                select: { id: true, name: true, slug: true },
              },
            },
          },
        },
      },
    },
  });
}

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollection(slug);

  if (!collection) {
    return { title: "Collection Not Found" };
  }

  return {
    title: collection.name,
    description: collection.description || `Explore our ${collection.name} collection at Femlura.`,
  };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params;
  const collection = await getCollection(slug);

  if (!collection) {
    notFound();
  }

  const products = collection.products.map((item) => ({
    id: item.product.id,
    name: item.product.name,
    slug: item.product.slug,
    price: Number(item.product.price),
    comparePrice: item.product.comparePrice
      ? Number(item.product.comparePrice)
      : null,
    images: item.product.images,
    category: item.product.category,
    isNew: item.product.isNew,
    inStock: item.product.inStock,
  }));

  return (
    <div className="pt-24">
      {/* Hero */}
      <section className="relative h-[50vh] min-h-[400px] flex items-center justify-center">
        {collection.image ? (
          <Image
            src={collection.image}
            alt={collection.name}
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="absolute inset-0 bg-champagne-light" />
        )}
        <div
          className={`absolute inset-0 ${collection.image ? "bg-black/40" : ""}`}
        />
        <div
          className={`relative z-10 text-center px-6 ${
            collection.image ? "text-white" : "text-black"
          }`}
        >
          <p
            className={`text-xs uppercase tracking-[0.3em] mb-4 ${
              collection.image ? "text-gold" : "text-gold"
            }`}
          >
            Collection
          </p>
          <h1 className="font-heading text-h1 mb-4">{collection.name}</h1>
          {collection.description && (
            <p
              className={`max-w-xl mx-auto ${
                collection.image ? "text-gray-200" : "text-gray-600"
              }`}
            >
              {collection.description}
            </p>
          )}
        </div>
      </section>

      {/* Products */}
      <section className="section-padding bg-white">
        <div className="container-luxury">
          {products.length > 0 ? (
            <>
              <p className="text-sm text-gray-500 mb-8">
                {products.length} {products.length === 1 ? "piece" : "pieces"} in
                this collection
              </p>
              <ProductGrid products={products} />
            </>
          ) : (
            <div className="text-center py-16">
              <p className="text-gray-500">No products in this collection yet.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
