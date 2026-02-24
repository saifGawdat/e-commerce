"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { SlidersHorizontal, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProductGrid } from "@/components/shop/product-grid";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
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
  nameAr?: string | null;
  slug: string;
  price: number;
  comparePrice?: number | null;
  images: { url: string; alt?: string | null }[];
  category: { id: string; name: string; nameAr?: string | null; slug: string };
  isNew?: boolean;
  inStock?: boolean;
}

interface Category {
  id: string;
  name: string;
  nameAr?: string | null;
  slug: string;
}

interface ShopContentProps {
  locale: string;
  initialProducts: Product[];
  initialCategories: Category[];
  initialPagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  initialFilters: {
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    material?: string;
    inStock?: boolean;
    sort?: string;
  };
}

const materialKeys = [
  "gold",
  "silver",
  "diamond",
  "pearl",
  "platinum",
] as const;

export const ShopContent: React.FC<ShopContentProps> = ({
  locale,
  initialProducts,
  initialCategories,
  initialPagination,
  initialFilters,
}) => {
  const t = useTranslations("shop");
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isFilterOpen, setIsFilterOpen] = React.useState(false);

  const sortOptions = [
    { value: "newest", label: t("filters.sortOptions.newest") },
    { value: "price-asc", label: t("filters.sortOptions.priceAsc") },
    { value: "price-desc", label: t("filters.sortOptions.priceDesc") },
  ];

  const materials = materialKeys.map((key) => ({
    key,
    label: t(`filters.materials.${key}`),
  }));
  const [products, setProducts] = React.useState(initialProducts);
  const [pagination, setPagination] = React.useState(initialPagination);
  const [isLoading, setIsLoading] = React.useState(false);

  const [filters, setFilters] = React.useState({
    category: initialFilters.category || "",
    minPrice: initialFilters.minPrice || 0,
    maxPrice: initialFilters.maxPrice || 100000,
    material: initialFilters.material || "",
    inStock: initialFilters.inStock || false,
    sort: initialFilters.sort || "newest",
  });

  // Local draft values for min/max price (strings) so user can type freely
  const [minPriceDraft, setMinPriceDraft] = React.useState(
    initialFilters.minPrice && initialFilters.minPrice > 0
      ? String(initialFilters.minPrice)
      : ""
  );
  const [maxPriceDraft, setMaxPriceDraft] = React.useState(
    initialFilters.maxPrice && initialFilters.maxPrice < 100000
      ? String(initialFilters.maxPrice)
      : ""
  );

  // Sync state when server props change (e.g. after navigation with new URL params)
  React.useEffect(() => {
    setProducts(initialProducts);
    setPagination(initialPagination);
    setFilters({
      category: initialFilters.category || "",
      minPrice: initialFilters.minPrice || 0,
      maxPrice: initialFilters.maxPrice ?? 100000,
      material: initialFilters.material || "",
      inStock: initialFilters.inStock || false,
      sort: initialFilters.sort || "newest",
    });
    setMinPriceDraft(
      initialFilters.minPrice && initialFilters.minPrice > 0
        ? String(initialFilters.minPrice)
        : ""
    );
    setMaxPriceDraft(
      initialFilters.maxPrice != null && initialFilters.maxPrice < 100000
        ? String(initialFilters.maxPrice)
        : ""
    );
  }, [
    initialProducts,
    initialPagination,
    initialFilters.category,
    initialFilters.minPrice,
    initialFilters.maxPrice,
    initialFilters.material,
    initialFilters.inStock,
    initialFilters.sort,
  ]);

  const updateURL = (newFilters: typeof filters) => {
    const params = new URLSearchParams();

    if (newFilters.category) params.set("category", newFilters.category);
    if (newFilters.minPrice > 0)
      params.set("minPrice", newFilters.minPrice.toString());
    if (newFilters.maxPrice < 100000)
      params.set("maxPrice", newFilters.maxPrice.toString());
    if (newFilters.material) params.set("material", newFilters.material);
    if (newFilters.inStock) params.set("inStock", "true");
    if (newFilters.sort && newFilters.sort !== "newest")
      params.set("sort", newFilters.sort);

    router.push(`/shop?${params.toString()}`, { scroll: false });
  };

  const handleFilterChange = (key: keyof typeof filters, value: string | number | boolean) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    updateURL(newFilters);
  };

  const clearFilters = () => {
    const newFilters = {
      category: "",
      minPrice: 0,
      maxPrice: 100000,
      material: "",
      inStock: false,
      sort: "newest",
    };
    setFilters(newFilters);
    router.push("/shop");
  };

  const activeFiltersCount = [
    filters.category,
    filters.minPrice > 0,
    filters.maxPrice < 100000,
    filters.material,
    filters.inStock,
  ].filter(Boolean).length;

  const renderFilterContent = () => (
    <div className="space-y-6">
      {/* Category */}
      <div className="border-b border-gray-100 pb-6">
        <h4 className="text-sm font-medium uppercase tracking-wider mb-4">
          {t("filters.category")}
        </h4>
        <div className="space-y-2">
          <button
            onClick={() => handleFilterChange("category", "")}
            className={cn(
              "block text-sm transition-colors",
              !filters.category
                ? "text-gold font-medium"
                : "text-gray-600 hover:text-black",
            )}
          >
            {t("filters.allCategories")}
          </button>
          {initialCategories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleFilterChange("category", category.slug)}
              className={cn(
                "block text-sm transition-colors",
                filters.category === category.slug
                  ? "text-gold font-medium"
                  : "text-gray-600 hover:text-black",
              )}
            >
              {locale === "ar" && category.nameAr ? category.nameAr : category.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-b border-gray-100 pb-6">
        <h4 className="text-sm font-medium uppercase tracking-wider mb-4">
          {t("filters.priceRange")}
        </h4>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder={t("filters.min")}
              value={minPriceDraft}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-9]/g, "");
                setMinPriceDraft(v);
              }}
              className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
            />
            <span className="text-gray-400">—</span>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder={t("filters.max")}
              value={maxPriceDraft}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-9]/g, "");
                setMaxPriceDraft(v);
              }}
              className="w-full border border-gray-200 px-3 py-2 text-sm focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
            />
          </div>
          <Button
            variant="primary"
            size="sm"
            className="w-full"
            onClick={() => {
              const min = minPriceDraft === "" ? 0 : parseInt(minPriceDraft, 10) || 0;
              const max =
                maxPriceDraft === ""
                  ? 100000
                  : parseInt(maxPriceDraft, 10) || 100000;
              const safeMin = Math.max(0, min);
              const safeMax = max < safeMin ? safeMin : Math.min(100000, max);
              const newFilters = {
                ...filters,
                minPrice: safeMin,
                maxPrice: safeMax,
              };
              setFilters(newFilters);
              setMinPriceDraft(safeMin > 0 ? String(safeMin) : "");
              setMaxPriceDraft(safeMax < 100000 ? String(safeMax) : "");
              updateURL(newFilters);
            }}
          >
            {t("filters.apply")}
          </Button>
        </div>
      </div>

      {/* Material */}
      <div className="border-b border-gray-100 pb-6">
        <h4 className="text-sm font-medium uppercase tracking-wider mb-4">
          {t("filters.material")}
        </h4>
        <div className="space-y-2">
          <button
            onClick={() => handleFilterChange("material", "")}
            className={cn(
              "block text-sm transition-colors",
              !filters.material
                ? "text-gold font-medium"
                : "text-gray-600 hover:text-black",
            )}
          >
            {t("filters.allMaterials")}
          </button>
          {materials.map((material) => (
            <button
              key={material.key}
              onClick={() => handleFilterChange("material", material.key)}
              className={cn(
                "block text-sm transition-colors",
                filters.material === material.key
                  ? "text-gold font-medium"
                  : "text-gray-600 hover:text-black",
              )}
            >
              {material.label}
            </button>
          ))}
        </div>
      </div>

      {/* In Stock Only */}
      <div className="pb-6">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(e) => handleFilterChange("inStock", e.target.checked)}
            className="w-4 h-4 border-gray-300 text-gold focus:ring-gold rounded"
          />
          <span className="text-sm">{t("filters.inStock")}</span>
        </label>
      </div>

      {/* Clear Filters */}
      {activeFiltersCount > 0 && (
        <Button variant="outline" onClick={clearFilters} fullWidth>
          {t("filters.clear")}
        </Button>
      )}
    </div>
  );

  return (
    <div className="flex gap-12">
      {/* Desktop Sidebar Filters */}
      <aside className="hidden lg:block w-64 flex-shrink-0">
        <div className="sticky top-32">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-heading">{t("filters.title")}</h3>
            {activeFiltersCount > 0 && (
              <span className="text-xs bg-gold text-white px-2 py-1">
                {activeFiltersCount}
              </span>
            )}
          </div>
          {renderFilterContent()}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-8">
          {/* Mobile Filter Button */}
          <Button
            variant="outline"
            onClick={() => setIsFilterOpen(true)}
            className="lg:hidden"
          >
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            {t("filters.title")}
            {activeFiltersCount > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-gold text-white text-xs">
                {activeFiltersCount}
              </span>
            )}
          </Button>

          <p className="text-sm text-gray-500 hidden lg:block">
            {t("filters.showing", {
              count: products.length,
              total: pagination.total,
            })}
          </p>

          {/* Sort */}
          <Select
            value={filters.sort}
            onValueChange={(value) => handleFilterChange("sort", value)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder={t("filters.sortPlaceholder")} />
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

        {/* Active Filters */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {filters.category && (() => {
              const cat = initialCategories.find((c) => c.slug === filters.category);
              const catName = cat ? (locale === "ar" && cat.nameAr ? cat.nameAr : cat.name) : "";
              return (
                <FilterTag
                  label={t("filters.filterTags.category", { name: catName })}
                  onRemove={() => handleFilterChange("category", "")}
                />
              );
            })()}
            {filters.minPrice > 0 && (
              <FilterTag
                label={t("filters.filterTags.min", { value: filters.minPrice })}
                onRemove={() => handleFilterChange("minPrice", 0)}
              />
            )}
            {filters.maxPrice < 100000 && (
              <FilterTag
                label={t("filters.filterTags.max", { value: filters.maxPrice })}
                onRemove={() => handleFilterChange("maxPrice", 100000)}
              />
            )}
            {filters.material && (
              <FilterTag
                label={t("filters.filterTags.material", {
                  name: t(`filters.materials.${filters.material}`),
                })}
                onRemove={() => handleFilterChange("material", "")}
              />
            )}
            {filters.inStock && (
              <FilterTag
                label={t("filters.filterTags.inStock")}
                onRemove={() => handleFilterChange("inStock", false)}
              />
            )}
          </div>
        )}

        {/* Products Grid */}
        <ProductGrid locale={locale} products={products} isLoading={isLoading} />

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-12">
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
              (page) => (
                <button
                  key={page}
                  onClick={() => {
                    const params = new URLSearchParams(searchParams.toString());
                    params.set("page", page.toString());
                    router.push(`/shop?${params.toString()}`);
                  }}
                  className={cn(
                    "w-10 h-10 flex items-center justify-center text-sm transition-colors",
                    page === pagination.page
                      ? "bg-black text-white"
                      : "border border-gray-200 hover:border-black",
                  )}
                >
                  {page}
                </button>
              ),
            )}
          </div>
        )}
      </div>

      {/* Mobile Filter Drawer */}
      <Drawer
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        side="left"
        title={t("filters.title")}
      >
        <div className="px-6 py-4">
          {renderFilterContent()}
        </div>
      </Drawer>
    </div>
  );
};

const FilterTag: React.FC<{ label: string; onRemove: () => void }> = ({
  label,
  onRemove,
}) => (
  <button
    onClick={onRemove}
    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-sm hover:bg-gray-200 transition-colors"
  >
    {label}
    <X className="w-3 h-3" />
  </button>
);
