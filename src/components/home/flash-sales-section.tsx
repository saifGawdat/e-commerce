"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { Zap, ArrowRight, Heart, ShoppingBag, Package } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { CountdownTimer } from "@/components/ui/countdown-timer";
import { FlashSaleBadge } from "@/components/shop/flash-sale-badge";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { useFeatureSettings } from "@/providers/settings-provider";
import { toast } from "sonner";

interface FlashSaleProduct {
  id: string;
  name: string;
  nameAr: string | null;
  slug: string;
  price: number;
  comparePrice: number | null;
  inStock: boolean;
  isNew?: boolean;
  images: { url: string; alt?: string | null }[];
  category: { name: string; nameAr: string | null };
}

interface FlashSale {
  id: string;
  title: string;
  titleAr: string | null;
  description: string | null;
  descriptionAr: string | null;
  discountType: "PERCENTAGE" | "FIXED_AMOUNT";
  discountValue: number;
  endDate: string;
  bannerImage: string | null;
  products: { product: FlashSaleProduct }[];
  _count: { products: number };
}

interface FlashSaleProductCardProps {
  product: FlashSaleProduct;
  discountType: "PERCENTAGE" | "FIXED_AMOUNT";
  discountValue: number;
  index: number;
}

const FlashSaleProductCard: React.FC<FlashSaleProductCardProps> = ({
  product,
  discountType,
  discountValue,
  index,
}) => {
  const locale = useLocale();
  const t = useTranslations("home.flashSales");
  const [isHovered, setIsHovered] = React.useState(false);
  const addToCart = useCartStore((state) => state.addItem);
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } =
    useWishlistStore();

  const inWishlist = isInWishlist(product.id);
  const mainImage = product.images[0]?.url || "/placeholder.jpg";
  const hoverImage = product.images[1]?.url || mainImage;

  const name = locale === "ar" && product.nameAr ? product.nameAr : product.name;
  const categoryName =
    locale === "ar" && product.category.nameAr
      ? product.category.nameAr
      : product.category.name;

  // Calculate flash sale price
  const originalPrice = Number(product.price);
  const flashPrice =
    discountType === "PERCENTAGE"
      ? originalPrice * (1 - Number(discountValue) / 100)
      : originalPrice - Number(discountValue);
  const finalPrice = Math.max(0, flashPrice);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!product.inStock) {
      toast.error(t("outOfStock"));
      return;
    }

    addToCart({
      productId: product.id,
      name: product.name,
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
        name: product.name,
        price: finalPrice,
        image: mainImage,
        slug: product.slug,
      });
      toast.success(t("addedToWishlist"));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={`/product/${product.slug}`} className="block">
        {/* Image Container */}
        <div className="relative aspect-product overflow-hidden bg-gray-100 rounded-lg mb-3">
          {/* Main Image */}
          {mainImage ? (
            <>
              <Image
                src={mainImage}
                alt={product.images[0]?.alt || name}
                fill
                className={cn(
                  "object-cover transition-opacity duration-500",
                  isHovered ? "opacity-0" : "opacity-100"
                )}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
              <Image
                src={hoverImage}
                alt={name}
                fill
                className={cn(
                  "object-cover transition-opacity duration-500",
                  isHovered ? "opacity-100" : "opacity-0"
                )}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="w-12 h-12 text-gray-300" />
            </div>
          )}

          {/* Flash Sale Badge */}
          <div className="absolute top-3 left-3">
            <FlashSaleBadge
              discountType={discountType}
              discountValue={Number(discountValue)}
            />
          </div>

          {/* Actions */}
          <div
            className={cn(
              "absolute top-3 right-3 transition-all duration-300",
              isHovered ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4"
            )}
          >
            <button
              onClick={handleWishlistToggle}
              className={cn(
                "w-9 h-9 bg-white flex items-center justify-center shadow-md rounded transition-colors",
                inWishlist ? "text-red-500" : "text-gray-600 hover:text-red-500"
              )}
              aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
            >
              <Heart className={cn("w-4 h-4", inWishlist && "fill-current")} />
            </button>
          </div>

          {/* Add to Cart */}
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
                "w-full py-3 text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors rounded-b-lg",
                product.inStock
                  ? "bg-black text-white hover:bg-red-600"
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
          <p className="text-xs uppercase tracking-wider text-white/60 mb-1">
            {categoryName}
          </p>
          <h3 className="font-medium text-white group-hover:text-gold transition-colors mb-2 line-clamp-1">
            {name}
          </h3>
          <div className="flex items-center justify-center gap-2">
            <span className="text-red-400 font-bold">{formatPrice(finalPrice)}</span>
            <span className="text-white/40 line-through text-sm">
              {formatPrice(originalPrice)}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export const FlashSalesSection: React.FC = () => {
  const t = useTranslations("home.flashSales");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const { settings } = useFeatureSettings();
  const [flashSale, setFlashSale] = React.useState<FlashSale | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isExpired, setIsExpired] = React.useState(false);

  React.useEffect(() => {
    if (!settings.flashSalesEnabled) {
      setIsLoading(false);
      return;
    }

    async function fetchActiveFlashSale() {
      try {
        const response = await fetch("/api/flash-sales/active");
        const data = await response.json();
        if (data.flashSale) {
          // Transform the data
          const transformed = {
            ...data.flashSale,
            discountValue: Number(data.flashSale.discountValue),
            products: data.flashSale.products.map((p: { product: FlashSaleProduct }) => ({
              product: {
                ...p.product,
                price: Number(p.product.price),
                comparePrice: p.product.comparePrice
                  ? Number(p.product.comparePrice)
                  : null,
              },
            })),
          };
          setFlashSale(transformed);
        }
      } catch (error) {
        console.error("Failed to fetch flash sale:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchActiveFlashSale();
  }, [settings.flashSalesEnabled]);

  const handleExpire = React.useCallback(() => {
    setIsExpired(true);
  }, []);

  // Don't render if disabled, loading, no flash sale, expired, or no products
  if (
    !settings.flashSalesEnabled ||
    isLoading ||
    !flashSale ||
    isExpired ||
    flashSale.products.length === 0
  ) {
    return null;
  }

  const title =
    locale === "ar" && flashSale.titleAr ? flashSale.titleAr : flashSale.title;
  const description =
    locale === "ar" && flashSale.descriptionAr
      ? flashSale.descriptionAr
      : flashSale.description;

  const displayProducts = flashSale.products.slice(0, 4);
  const hasMore = flashSale._count.products > 4;

  return (
    <section className="py-16 bg-gradient-to-br from-red-700 via-red-600 to-red-800 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="container-luxury relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          {/* Lightning icon with glow */}
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-full mb-4">
            <Zap className="w-8 h-8 text-yellow-400 fill-yellow-400" />
          </div>

          <p className="text-xs uppercase tracking-[0.3em] text-yellow-400 mb-3">
            {t("tagline")}
          </p>
          <h2 className="font-heading text-3xl md:text-4xl text-white mb-4">
            {title}
          </h2>
          {description && (
            <p className="text-white/70 max-w-2xl mx-auto mb-6">{description}</p>
          )}

          {/* Countdown Timer */}
          <div className="flex justify-center">
            <CountdownTimer
              endDate={flashSale.endDate}
              onExpire={handleExpire}
              size="lg"
              labels={{
                days: t("days"),
                hours: t("hours"),
                minutes: t("minutes"),
                seconds: t("seconds"),
              }}
            />
          </div>
        </motion.div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
          {displayProducts.map((item, index) => (
            <FlashSaleProductCard
              key={item.product.id}
              product={item.product}
              discountType={flashSale.discountType}
              discountValue={flashSale.discountValue}
              index={index}
            />
          ))}
        </div>

        {/* View All Link */}
        {hasMore && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-red-600 font-semibold rounded-lg hover:bg-yellow-400 hover:text-black transition-colors"
            >
              {tCommon("viewAll")}
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </motion.div>
        )}
      </div>
    </section>
  );
};
