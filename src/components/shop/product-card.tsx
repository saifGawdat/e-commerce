"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Eye } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { cn, formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { Badge } from "@/components/ui/badge";
import { FlashSaleBadge } from "@/components/shop/flash-sale-badge";
import { toast } from "sonner";

interface FlashSaleInfo {
  discountType: "PERCENTAGE" | "FIXED_AMOUNT";
  discountValue: number;
}

interface ProductCardProps {
  locale?: string;
  product: {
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
  };
  onQuickView?: () => void;
  flashSale?: FlashSaleInfo | null;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  locale: localeProp,
  product,
  onQuickView,
  flashSale,
}) => {
  const defaultLocale = useLocale();
  const locale = localeProp ?? defaultLocale;
  const displayName = locale === "ar" && product.nameAr ? product.nameAr : product.name;
  const displayCategoryName =
    locale === "ar" && product.category?.nameAr ? product.category.nameAr : product.category?.name ?? "";
  const t = useTranslations("product");
  const [isHovered, setIsHovered] = React.useState(false);
  const addToCart = useCartStore((state) => state.addItem);
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } =
    useWishlistStore();

  const inWishlist = isInWishlist(product.id);
  const mainImage = product.images[0]?.url || "/placeholder.jpg";
  const hoverImage = product.images[1]?.url || mainImage;
  const isOnSale = product.comparePrice && product.comparePrice > product.price;

  // Calculate flash sale price if applicable
  const hasFlashSale = !!flashSale;
  const flashPrice = hasFlashSale
    ? flashSale.discountType === "PERCENTAGE"
      ? product.price * (1 - flashSale.discountValue / 100)
      : product.price - flashSale.discountValue
    : product.price;
  const finalPrice = Math.max(0, hasFlashSale ? flashPrice : product.price);
  const displayOriginalPrice = hasFlashSale ? product.price : product.comparePrice;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!product.inStock) {
      toast.error(t("outOfStockMessage"));
      return;
    }

    addToCart({
      productId: product.id,
      name: displayName,
      price: finalPrice,
      image: mainImage,
      quantity: 1,
      slug: product.slug,
    });
    toast.success(t("addedToBag"));
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (inWishlist) {
      removeFromWishlist(product.id);
      toast.success(t("removedFromWishlist"));
    } else {
      addToWishlist({
        productId: product.id,
        name: displayName,
        price: finalPrice,
        image: mainImage,
        slug: product.slug,
      });
      toast.success(t("addedToWishlist"));
    }
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onQuickView?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={`/product/${product.slug}`} className="block">
        {/* Image Container */}
        <div className="relative aspect-product overflow-hidden bg-gray-100 mb-4">
          {/* Main Image */}
          <Image
            src={mainImage}
            alt={product.images[0]?.alt || displayName}
            fill
            className={cn(
              "object-cover transition-opacity duration-500",
              isHovered ? "opacity-0" : "opacity-100"
            )}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
          {/* Hover Image */}
          <Image
            src={hoverImage}
            alt={displayName}
            fill
            className={cn(
              "object-cover transition-opacity duration-500",
              isHovered ? "opacity-100" : "opacity-0"
            )}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {hasFlashSale && (
              <FlashSaleBadge
                discountType={flashSale.discountType}
                discountValue={flashSale.discountValue}
              />
            )}
            {product.isNew && !hasFlashSale && <Badge variant="new">{t("new")}</Badge>}
            {isOnSale && !hasFlashSale && <Badge variant="sale">{t("sale")}</Badge>}
            {!product.inStock && <Badge variant="soldOut">{t("soldOut")}</Badge>}
          </div>

          {/* Action Buttons */}
          <div
            className={cn(
              "absolute top-3 right-3 flex flex-col gap-2 transition-all duration-300",
              isHovered ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4"
            )}
          >
            <button
              onClick={handleWishlistToggle}
              className={cn(
                "w-9 h-9 bg-white flex items-center justify-center shadow-md transition-colors",
                inWishlist
                  ? "text-red-500"
                  : "text-gray-600 hover:text-red-500"
              )}
              aria-label={inWishlist ? t("removeFromWishlist") : t("addToWishlist")}
            >
              <Heart
                className={cn("w-4 h-4", inWishlist && "fill-current")}
              />
            </button>
            {onQuickView && (
              <button
                onClick={handleQuickView}
                className="w-9 h-9 bg-white flex items-center justify-center shadow-md text-gray-600 hover:text-black transition-colors"
                aria-label={t("quickView")}
              >
                <Eye className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Add to Cart Button */}
          <div
            className={cn(
              "absolute bottom-0 left-0 right-0 transition-all duration-300",
              isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-full"
            )}
          >
            <button
              onClick={handleAddToCart}
              disabled={!product.inStock}
              className={cn(
                "w-full py-3 text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors",
                product.inStock
                  ? "bg-black text-white hover:bg-gold hover:text-white"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              )}
            >
              <ShoppingBag className="w-4 h-4" />
              {product.inStock ? t("addToBag") : t("soldOut")}
            </button>
          </div>
        </div>

        {/* Product Info */}
        <div className="text-center">
          <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">
            {displayCategoryName}
          </p>
          <h3 className="font-medium text-black group-hover:text-gold transition-colors mb-2 line-clamp-1">
            {displayName}
          </h3>
          <div className="flex items-center justify-center gap-2">
            <span className={cn((isOnSale || hasFlashSale) && "text-red-600 font-semibold")}>
              {formatPrice(finalPrice)}
            </span>
            {(isOnSale || hasFlashSale) && displayOriginalPrice && (
              <span className="text-gray-400 line-through text-sm">
                {formatPrice(displayOriginalPrice)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};
