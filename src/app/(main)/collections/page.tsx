export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import prisma from "@/lib/prisma";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/lib/seo.config";

export const metadata: Metadata = {
  title: "Jewelry Collections",
  description: "Explore our curated luxury jewelry collections. From bridal elegance to everyday sophistication, each collection tells a unique story of artistry and craftsmanship.",
  keywords: [
    "jewelry collections",
    "luxury collections",
    "bridal jewelry",
    "signature jewelry",
    "curated jewelry",
    "Femlura collections",
  ],
  alternates: {
    canonical: `${siteConfig.url}/collections`,
  },
  openGraph: {
    type: "website",
    title: "Jewelry Collections | Femlura",
    description: "Explore our curated jewelry collections. Each collection tells a unique story of elegance and craftsmanship.",
    url: `${siteConfig.url}/collections`,
    siteName: siteConfig.name,
    locale: siteConfig.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: "Jewelry Collections | Femlura",
    description: "Explore our curated jewelry collections.",
    site: siteConfig.twitterHandle,
  },
};

async function getCollections() {
  return prisma.collection.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      products: {
        include: {
          product: {
            include: {
              images: {
                take: 1,
                orderBy: { position: "asc" },
              },
            },
          },
        },
        take: 4,
      },
    },
  });
}

export default async function CollectionsPage() {
  const collections = await getCollections();

  return (
    <div className="pt-24">
      {/* Hero */}
      <section className="bg-champagne-light py-16 md:py-24 text-center">
        <div className="container-luxury">
          <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4">
            Curated for You
          </p>
          <h1 className="font-heading text-h1 mb-4">Our Collections</h1>
          <p className="text-gray-600 max-w-xl mx-auto">
            Each collection is thoughtfully curated to bring you pieces that
            celebrate the artistry of fine jewelry and the elegance it brings to
            every moment.
          </p>
        </div>
      </section>

      {/* Collections */}
      <section className="section-padding bg-white">
        <div className="container-luxury">
          <div className="space-y-24">
            {collections.map((collection, index) => (
              <div
                key={collection.id}
                className={`grid lg:grid-cols-2 gap-12 lg:gap-16 items-center ${
                  index % 2 === 1 ? "lg:grid-flow-row-dense" : ""
                }`}
              >
                {/* Image */}
                <div
                  className={`relative ${index % 2 === 1 ? "lg:col-start-2" : ""}`}
                >
                  <div className="aspect-[4/3] relative overflow-hidden bg-gray-100">
                    {collection.image ? (
                      <Image
                        src={collection.image}
                        alt={collection.name}
                        fill
                        className="object-cover"
                      />
                    ) : collection.products[0]?.product.images[0]?.url ? (
                      <Image
                        src={collection.products[0].product.images[0].url}
                        alt={collection.name}
                        fill
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  {/* Decorative border */}
                  <div
                    className={`absolute -bottom-6 ${
                      index % 2 === 1 ? "-right-6" : "-left-6"
                    } w-full h-full border-2 border-gold -z-10`}
                  />
                </div>

                {/* Content */}
                <div
                  className={`${index % 2 === 1 ? "lg:col-start-1 lg:row-start-1" : ""}`}
                >
                  <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4">
                    Collection
                  </p>
                  <h2 className="font-heading text-h2 mb-4">{collection.name}</h2>
                  {collection.description && (
                    <p className="text-gray-600 mb-8">{collection.description}</p>
                  )}

                  {/* Preview Products */}
                  {collection.products.length > 0 && (
                    <div className="grid grid-cols-4 gap-2 mb-8">
                      {collection.products.slice(0, 4).map((item) => (
                        <div
                          key={item.id}
                          className="aspect-square relative bg-gray-100"
                        >
                          {item.product.images[0]?.url && (
                            <Image
                              src={item.product.images[0].url}
                              alt={item.product.name}
                              fill
                              className="object-cover"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <Link
                    href={`/collections/${collection.slug}`}
                    className="inline-flex items-center gap-2 text-sm uppercase tracking-wider font-medium hover:text-gold transition-colors group"
                  >
                    Explore Collection
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {collections.length === 0 && (
            <div className="text-center py-16">
              <p className="text-gray-500">No collections available yet.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
