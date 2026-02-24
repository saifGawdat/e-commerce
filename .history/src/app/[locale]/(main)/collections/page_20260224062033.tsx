export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import prisma from "@/lib/prisma";
import { ArrowRight } from "lucide-react";
import { getPageSeo } from "@/lib/get-page-seo";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const seo = await getPageSeo("collections", locale);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://femlura.com";

  return {
    title: seo.metaTitle,
    description: seo.metaDescription,
    keywords: seo.metaKeywords,
    alternates: {
      canonical: `${siteUrl}/collections`,
    },
    openGraph: {
      type: "website",
      title: `${seo.metaTitle} | Femlura`,
      description: seo.metaDescription,
      url: `${siteUrl}/collections`,
      siteName: "Femlura",
      images: seo.ogImage ? [{ url: seo.ogImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${seo.metaTitle} | Femlura`,
      description: seo.metaDescription,
    },
  };
}

async function getCollections() {
  try {
    return await prisma.collection.findMany({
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
  } catch {
    return [];
  }
}

export default async function CollectionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("collections");
  const collections = await getCollections();

  return (
    <div className="pt-24">
      {/* Hero */}
      <section className="bg-champagne-light py-16 md:py-24 text-center">
        <div className="container-luxury">
          <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4">
            {t("hero.tagline")}
          </p>
          <h1 className="font-heading text-h1 mb-4">{t("hero.title")}</h1>
          <p className="text-gray-600 max-w-xl mx-auto">
            {t("hero.description")}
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
                        alt={
                          locale === "ar"
                            ? collection.nameAr || collection.name
                            : collection.name
                        }
                        fill
                        className="object-cover"
                      />
                    ) : collection.products[0]?.product.images[0]?.url ? (
                      <Image
                        src={collection.products[0].product.images[0].url}
                        alt={
                          locale === "ar"
                            ? collection.nameAr || collection.name
                            : collection.name
                        }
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
                    {t("collection.tagline")}
                  </p>
                  <h2 className="font-heading text-h2 mb-4">
                    {locale === "ar"
                      ? collection.nameAr || collection.name
                      : collection.name}
                  </h2>
                  {collection.description && (
                    <p className="text-gray-600 mb-8">
                      {locale === "ar"
                        ? collection.descriptionAr || collection.description
                        : collection.description}
                    </p>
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
                              alt={
                                locale === "ar"
                                  ? item.product.nameAr || item.product.name
                                  : item.product.name
                              }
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
                    {t("collection.explore")}
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {collections.length === 0 && (
            <div className="text-center py-16">
              <p className="text-gray-500">{t("empty")}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
