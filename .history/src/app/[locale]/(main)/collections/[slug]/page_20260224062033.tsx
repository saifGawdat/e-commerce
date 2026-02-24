import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import prisma from "@/lib/prisma";
import { ProductGrid } from "@/components/shop/product-grid";
import { JsonLd } from "@/components/seo/json-ld";
import {
  siteConfig,
  generateCollectionSchema,
  generateBreadcrumbSchema,
} from "@/lib/seo.config";
import { getTranslations } from "next-intl/server";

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
    return {
      title: "Collection Not Found",
      description: "The collection you're looking for could not be found.",
    };
  }

  const collectionUrl = `${siteConfig.url}/collections/${collection.slug}`;

  // Use custom SEO fields if available
  const metaTitle = collection.metaTitle || `${collection.name} Collection`;
  const metaDescription =
    collection.metaDescription ||
    collection.description ||
    `Explore our exquisite ${collection.name} collection. Discover handcrafted luxury jewelry pieces at Femlura.`;

  const defaultKeywords = [
    collection.name,
    "jewelry collection",
    "luxury jewelry",
    "Femlura",
    "handcrafted jewelry",
    "Egyptian jewelry",
  ];

  const keywords = collection.metaKeywords
    ? collection.metaKeywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean)
    : defaultKeywords;

  return {
    title: metaTitle,
    description: metaDescription,
    keywords,
    alternates: {
      canonical: collectionUrl,
    },
    openGraph: {
      type: "website",
      title: `${metaTitle} | Femlura`,
      description: metaDescription,
      url: collectionUrl,
      siteName: siteConfig.name,
      images: collection.image
        ? [
            {
              url: collection.image,
              width: 1200,
              height: 630,
              alt: metaTitle,
            },
          ]
        : undefined,
      locale: siteConfig.locale,
    },
    twitter: {
      card: "summary_large_image",
      title: `${metaTitle} | Femlura`,
      description: metaDescription,
      images: collection.image ? [collection.image] : undefined,
      site: siteConfig.twitterHandle,
    },
  };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug, locale } = await params;
  const t = await getTranslations("collections.individual");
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

  // Generate structured data
  const collectionSchema = generateCollectionSchema({
    name: collection.name,
    description:
      collection.description || `${collection.name} collection from Femlura`,
    image: collection.image || undefined,
    slug: collection.slug,
    productCount: products.length,
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Collections", url: "/collections" },
    { name: collection.name, url: `/collections/${collection.slug}` },
  ]);

  return (
    <>
      <JsonLd data={collectionSchema} />
      <JsonLd data={breadcrumbSchema} />
      <div className="pt-24">
        {/* Hero */}
        <section className="relative h-[50vh] min-h-[400px] flex items-center justify-center">
          {collection.image ? (
            <Image
              src={collection.image}
              alt={
                locale === "ar"
                  ? collection.nameAr || collection.name
                  : collection.name
              }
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
              {t("tagline")}
            </p>
            <h1 className="font-heading text-h1 mb-4">
              {locale === "ar"
                ? collection.nameAr || collection.name
                : collection.name}
            </h1>
            {collection.description && (
              <p
                className={`max-w-xl mx-auto ${
                  collection.image ? "text-gray-200" : "text-gray-600"
                }`}
              >
                {locale === "ar"
                  ? collection.descriptionAr || collection.description
                  : collection.description}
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
                  {t("pieces", { count: products.length })}
                </p>
                <ProductGrid products={products} />
              </>
            ) : (
              <div className="text-center py-16">
                <p className="text-gray-500">{t("noProducts")}</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
