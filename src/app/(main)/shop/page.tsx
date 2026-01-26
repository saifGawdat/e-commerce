import { Suspense } from "react";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { ShopContent } from "./shop-content";
import { ProductGridSkeleton } from "@/components/ui/skeleton";
import { siteConfig } from "@/lib/seo.config";

export const metadata: Metadata = {
  title: "Shop Luxury Jewelry",
  description: "Explore our exquisite collection of handcrafted luxury jewelry. Discover stunning necklaces, elegant rings, beautiful earrings, and sophisticated bracelets crafted with passion and precision.",
  keywords: [
    "shop jewelry",
    "buy jewelry online",
    "luxury jewelry Egypt",
    "gold necklaces",
    "diamond rings",
    "gold earrings",
    "bracelets",
    "Femlura jewelry",
    "handcrafted jewelry",
  ],
  alternates: {
    canonical: `${siteConfig.url}/shop`,
  },
  openGraph: {
    type: "website",
    title: "Shop Luxury Jewelry | Femlura",
    description: "Explore our exquisite collection of handcrafted luxury jewelry. Necklaces, rings, earrings, and bracelets.",
    url: `${siteConfig.url}/shop`,
    siteName: siteConfig.name,
    locale: siteConfig.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: "Shop Luxury Jewelry | Femlura",
    description: "Explore our exquisite collection of handcrafted luxury jewelry.",
    site: siteConfig.twitterHandle,
  },
};

interface ShopPageProps {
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
          select: { id: true, name: true, slug: true },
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

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const resolvedSearchParams = await searchParams;
  const [categories, { products, pagination }] = await Promise.all([
    getCategories(),
    getProducts(resolvedSearchParams),
  ]);

  return (
    <div className="pt-24">
      {/* Hero Banner */}
      <div className="bg-champagne-light py-16 md:py-24 text-center">
        <div className="container-luxury">
          <h1 className="font-heading text-h1 mb-4">Shop All</h1>
          <p className="text-gray-600 max-w-xl mx-auto">
            Discover our complete collection of exquisite jewelry, crafted with
            passion and designed to celebrate your unique beauty.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="container-luxury section-padding-sm">
        <Suspense fallback={<ProductGridSkeleton count={12} />}>
          <ShopContent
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
