"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { ProductGrid } from "@/components/shop/product-grid";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number | null;
  images: { url: string; alt?: string | null }[];
  category: { id: string; name: string; slug: string };
  isNew?: boolean;
  inStock?: boolean;
}

interface SearchContentProps {
  query: string;
  initialProducts: Product[];
  initialPagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  initialSort: string;
}

export const SearchContent: React.FC<SearchContentProps> = ({
  query,
  initialProducts,
  initialPagination,
  initialSort,
}) => {
  const t = useTranslations("search");
  const tShop = useTranslations("shop");
  const router = useRouter();
  const searchParams = useSearchParams();

  // Use props directly - they come fresh from the server on each navigation
  const products = initialProducts;
  const pagination = initialPagination;
  const [sort, setSort] = React.useState(initialSort);

  // Update sort when initialSort changes (on navigation)
  React.useEffect(() => {
    setSort(initialSort);
  }, [initialSort]);

  const sortOptions = [
    { value: "newest", label: tShop("filters.sortOptions.newest") },
    { value: "price-asc", label: tShop("filters.sortOptions.priceAsc") },
    { value: "price-desc", label: tShop("filters.sortOptions.priceDesc") },
  ];

  const handleSortChange = (value: string) => {
    setSort(value);
    const params = new URLSearchParams(searchParams.toString());
    if (value !== "newest") {
      params.set("sort", value);
    } else {
      params.delete("sort");
    }
    router.push(`/search?${params.toString()}`, { scroll: false });
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`/search?${params.toString()}`);
  };

  return (
    <>
      {/* Hero */}
      <div className="bg-champagne-light py-16 md:py-24 text-center">
        <div className="container-luxury">
          <h1 className="font-heading text-h1 mb-4">
            {query ? t("resultsFor", { query }) : t("title")}
          </h1>
          {pagination.total > 0 && (
            <p className="text-gray-600">
              {t("showing", { count: pagination.total })}
            </p>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="container-luxury section-padding-sm">
        {products.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-6">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="font-heading text-2xl mb-2">{t("noResults")}</h2>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              {t("noResultsDescription", { query })}
            </p>
            <Button asChild>
              <Link href="/shop">{t("browseCollection")}</Link>
            </Button>
          </div>
        ) : (
          <>
            {/* Top Bar */}
            <div className="flex items-center justify-between mb-8">
              <p className="text-sm text-gray-500">
                {t("showing", { count: pagination.total })}
              </p>

              {/* Sort */}
              <Select value={sort} onValueChange={handleSortChange}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder={t("sortBy")} />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Products Grid */}
            <ProductGrid products={products} />

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={cn(
                        "w-10 h-10 flex items-center justify-center text-sm transition-colors",
                        page === pagination.page
                          ? "bg-black text-white"
                          : "border border-gray-200 hover:border-black"
                      )}
                    >
                      {page}
                    </button>
                  )
                )}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
};
