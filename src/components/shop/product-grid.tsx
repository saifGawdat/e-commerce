"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ProductCard } from "./product-card";
import { ProductCardSkeleton } from "@/components/ui/skeleton";

interface Product {
  id: string;
  name: string;
  nameAr?: string | null;
  slug: string;
  price: number;
  comparePrice?: number | null;
  images: { url: string; alt?: string | null }[];
  category: { name: string; nameAr?: string | null };
  isNew?: boolean;
  inStock?: boolean;
}

interface ProductGridProps {
  locale: string;
  products: Product[];
  isLoading?: boolean;
  onQuickView?: (product: Product) => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  locale,
  products,
  isLoading = false,
  onQuickView,
}) => {
  const t = useTranslations("shop");

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 text-lg">{t("noProducts")}</p>
        <p className="text-gray-400 text-sm mt-2">
          {t("noProductsDescription")}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          locale={locale}
          product={product}
          onQuickView={onQuickView ? () => onQuickView(product) : undefined}
        />
      ))}
    </div>
  );
};
