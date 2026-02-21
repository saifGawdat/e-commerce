"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useEngagement } from "@/providers/engagement-provider";
import { ProductCard } from "@/components/shop/product-card";
import { Skeleton } from "@/components/ui/skeleton";

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number | null;
  images: { url: string; alt?: string | null }[];
  category: { name: string };
  isNew?: boolean;
  inStock?: boolean;
}

interface ProductRecommendationsProps {
  productId: string;
  className?: string;
}

export const ProductRecommendations: React.FC<ProductRecommendationsProps> = ({
  productId,
  className,
}) => {
  const t = useTranslations("engagement.recommendations");
  const { settings } = useEngagement();
  const [products, setProducts] = React.useState<Product[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    if (!settings.recommendationsEnabled) {
      setIsLoading(false);
      return;
    }

    async function fetchRecommendations() {
      try {
        const response = await fetch(`/api/engagement/recommendations/${productId}`);
        if (response.ok) {
          const data = await response.json();
          setProducts(data.products || []);
        }
      } catch (error) {
        console.error("Failed to fetch recommendations:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchRecommendations();
  }, [productId, settings.recommendationsEnabled]);

  if (!settings.recommendationsEnabled) return null;

  if (isLoading) {
    return (
      <div className={className}>
        <h2 className="font-heading text-h3 text-center mb-8">
          {t("title")}
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-square w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (products.length === 0) return null;

  return (
    <div className={className}>
      <h2 className="font-heading text-h3 text-center mb-8">
        {t("title")}
      </h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};
