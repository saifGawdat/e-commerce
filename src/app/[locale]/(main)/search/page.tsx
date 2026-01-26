import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import prisma from "@/lib/prisma";
import { SearchContent } from "./search-content";
import { ProductGridSkeleton } from "@/components/ui/skeleton";

// Force dynamic rendering to ensure search params are read on each request
export const dynamic = "force-dynamic";

interface SearchPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    q?: string;
    sort?: string;
    page?: string;
  }>;
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const resolvedParams = await searchParams;
  const query = resolvedParams.q || "";

  return {
    title: query ? `Search: ${query}` : "Search",
    description: query
      ? `Search results for "${query}" at Femlura. Discover handcrafted luxury jewelry.`
      : "Search our collection of luxury jewelry at Femlura.",
  };
}

async function getSearchResults(searchParams: Awaited<SearchPageProps["searchParams"]>) {
  const query = searchParams.q || "";
  const page = parseInt(searchParams.page || "1");
  const limit = 12;
  const skip = (page - 1) * limit;

  if (!query.trim()) {
    return {
      products: [],
      pagination: {
        page: 1,
        limit,
        total: 0,
        totalPages: 0,
      },
    };
  }

  const where: any = {
    OR: [
      { name: { contains: query } },
      { nameAr: { contains: query } },
      { description: { contains: query } },
      { descriptionAr: { contains: query } },
    ],
  };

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

export default async function SearchPage({ params, searchParams }: SearchPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams.q || "";
  const { products, pagination } = await getSearchResults(resolvedSearchParams);

  const isArabic = locale === "ar";

  return (
    <div className="pt-24">
      <Suspense fallback={<ProductGridSkeleton count={12} />}>
        <SearchContent
          query={query}
          initialProducts={products.map((product) => ({
            ...product,
            name: (isArabic && product.nameAr) ? product.nameAr : product.name,
            price: Number(product.price),
            comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
            category: {
              ...product.category,
              name: (isArabic && product.category.nameAr) ? product.category.nameAr : product.category.name,
            },
          }))}
          initialPagination={pagination}
          initialSort={resolvedSearchParams.sort || "newest"}
        />
      </Suspense>
    </div>
  );
}
