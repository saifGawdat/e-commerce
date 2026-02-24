import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import prisma from "@/lib/prisma";
import { ShopContent } from "./shop-content";
import { ProductGridSkeleton } from "@/components/ui/skeleton";
import { siteConfig } from "@/lib/seo.config";
import { getPageSeo } from "@/lib/get-page-seo";

interface ShopPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    material?: string;
    inStock?: string;
    sort?: string;
    page?: string;
  }>;
}

export async function generateMetadata({ params, searchParams }: ShopPageProps): Promise<Metadata> {
  const { locale } = await params;
  const resolvedParams = await searchParams;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || siteConfig.url;

  // If a category is selected, use category-specific SEO
  if (resolvedParams.category) {
    const category = await prisma.category.findUnique({
      where: { slug: resolvedParams.category },
    });

    if (category) {
      const metaTitle = category.metaTitle || `${category.name} - Luxury Jewelry`;
      const metaDescription = category.metaDescription ||
        category.description ||
        `Shop exquisite ${category.name.toLowerCase()} at Femlura. Discover handcrafted luxury jewelry pieces.`;
      const keywords = category.metaKeywords || `${category.name}, luxury jewelry, Femlura, handcrafted jewelry`;

      return {
        title: metaTitle,
        description: metaDescription,
        keywords,
        alternates: {
          canonical: `${siteUrl}/shop?category=${category.slug}`,
        },
        openGraph: {
          type: "website",
          title: `${metaTitle} | Femlura`,
          description: metaDescription,
          url: `${siteUrl}/shop?category=${category.slug}`,
          siteName: "Femlura",
          images: category.image ? [{ url: category.image }] : undefined,
        },
        twitter: {
          card: "summary_large_image",
          title: `${metaTitle} | Femlura`,
          description: metaDescription,
          images: category.image ? [category.image] : undefined,
        },
      };
    }
  }

  // Default shop page SEO
  const seo = await getPageSeo("shop", locale);

  return {
    title: seo.metaTitle,
    description: seo.metaDescription,
    keywords: seo.metaKeywords,
    alternates: {
      canonical: `${siteUrl}/shop`,
    },
    openGraph: {
      type: "website",
      title: `${seo.metaTitle} | Femlura`,
      description: seo.metaDescription,
      url: `${siteUrl}/shop`,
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

async function getCategories() {
  return prisma.category.findMany({
    orderBy: { position: "asc" },
  });
}

async function getProducts(searchParams: Awaited<ShopPageProps["searchParams"]>) {
  const page = parseInt(searchParams.page || "1");
  const limit = 12;
  const skip = (page - 1) * limit;

  const where: any = {};

  if (searchParams.category) {
    where.category = { slug: searchParams.category };
  }

  if (searchParams.minPrice || searchParams.maxPrice) {
    where.price = {};
    if (searchParams.minPrice) where.price.gte = parseFloat(searchParams.minPrice);
    if (searchParams.maxPrice) where.price.lte = parseFloat(searchParams.maxPrice);
  }

  if (searchParams.material) {
    where.material = { contains: searchParams.material };
  }

  if (searchParams.inStock === "true") {
    where.inStock = true;
  }

  let orderBy: any = {};
  switch (searchParams.sort) {
    case "price-asc":
      orderBy = { price: "asc" };
      break;
    case "price-desc":
      orderBy = { price: "desc" };
      break;
    case "newest":
      orderBy = { createdAt: "desc" };
      break;
    default:
      orderBy = { createdAt: "desc" };
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: {
        images: {
          orderBy: { position: "asc" },
        },
        category: {
          select: { id: true, name: true, nameAr: true, slug: true },
        },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export default async function ShopPage({ params, searchParams }: ShopPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("shop");
  const resolvedSearchParams = await searchParams;
  const [categories, { products, pagination }] = await Promise.all([
    getCategories(),
    getProducts(resolvedSearchParams),
  ]);

  // Get selected category for hero display
  const selectedCategory = resolvedSearchParams.category
    ? categories.find((c) => c.slug === resolvedSearchParams.category)
    : null;

  return (
    <div className="pt-24">
      {/* Hero Banner */}
      <div className="bg-champagne-light py-16 md:py-24 text-center">
        <div className="container-luxury">
          <h1 className="font-heading text-h1 mb-4">
            {selectedCategory ? selectedCategory.name : t("title")}
          </h1>
          <p className="text-gray-600 max-w-xl mx-auto">
            {selectedCategory?.description || t("defaultDescription")}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="container-luxury section-padding-sm">
        <Suspense fallback={<ProductGridSkeleton count={12} />}>
          <ShopContent
            locale={locale}
            initialProducts={products.map((product) => ({
              ...product,
              price: Number(product.price),
              comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
            }))}
            initialCategories={categories}
            initialPagination={pagination}
            initialFilters={{
              category: resolvedSearchParams.category,
              minPrice: resolvedSearchParams.minPrice ? parseFloat(resolvedSearchParams.minPrice) : undefined,
              maxPrice: resolvedSearchParams.maxPrice ? parseFloat(resolvedSearchParams.maxPrice) : undefined,
              material: resolvedSearchParams.material,
              inStock: resolvedSearchParams.inStock === "true",
              sort: resolvedSearchParams.sort as any,
            }}
          />
        </Suspense>
      </div>
    </div>
  );
}
