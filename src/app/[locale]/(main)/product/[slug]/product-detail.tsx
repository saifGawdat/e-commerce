"use client";

import * as React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  ShoppingBag,
  Minus,
  Plus,
  ChevronLeft,
  ChevronRight,
  X,
  Truck,
  Shield,
  RotateCcw,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn, formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { useTrackView, trackClick } from "@/hooks/use-track-view";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ProductCard } from "@/components/shop/product-card";
import { RecentlyViewed } from "@/components/shop/recently-viewed";
import { ReviewSection } from "@/components/reviews";
import { LiveVisitorsBadge, StockAlertBadge, ProductRecommendations } from "@/components/engagement";
import { useRecentlyViewedStore } from "@/store/recently-viewed-store";
import { toast } from "sonner";

interface ProductDetailProps {
  locale: string;
  product: {
    id: string;
    name: string;
    nameAr?: string | null;
    slug: string;
    description: string;
    descriptionAr?: string | null;
    price: number;
    comparePrice?: number | null;
    material?: string | null;
    materialAr?: string | null;
    weight?: string | null;
    dimensions?: string | null;
    inStock: boolean;
    stockQuantity: number;
    isNew: boolean;
    images: { id: string; url: string; alt?: string | null }[];
    category: { id: string; name: string; nameAr?: string | null; slug: string };
    collections: { collection: { id: string; name: string; slug: string } }[];
  };
  relatedProducts: {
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
  }[];
}

export const ProductDetail: React.FC<ProductDetailProps> = ({
  locale,
  product,
  relatedProducts,
}) => {
  const t = useTranslations("product");
  const tCommon = useTranslations("common");

  const displayName = locale === "ar" && product.nameAr ? product.nameAr : product.name;
  const displayCategoryName =
    locale === "ar" && product.category?.nameAr ? product.category.nameAr : product.category?.name ?? "";

  const [selectedImage, setSelectedImage] = React.useState(0);
  const [quantity, setQuantity] = React.useState(1);
  const [isLightboxOpen, setIsLightboxOpen] = React.useState(false);

  const addToCart = useCartStore((state) => state.addItem);
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } =
    useWishlistStore();
  const addToRecentlyViewed = useRecentlyViewedStore((state) => state.addItem);

  // Track product view (after 2 seconds on page)
  useTrackView({ productId: product.id, source: "direct" });

  // Add to recently viewed
  React.useEffect(() => {
    addToRecentlyViewed({
      productId: product.id,
      name: displayName,
      slug: product.slug,
      price: product.price,
      image: product.images[0]?.url || "/placeholder.jpg",
    });
  }, [product.id, displayName, product.slug, product.price, product.images, addToRecentlyViewed]);

  const inWishlist = isInWishlist(product.id);
  const isOnSale = product.comparePrice && product.comparePrice > product.price;

  const handleAddToCart = () => {
    if (!product.inStock) {
      toast.error(t("outOfStock"));
      return;
    }

    addToCart({
      productId: product.id,
      name: displayName,
      price: product.price,
      image: product.images[0]?.url || "/placeholder.jpg",
      quantity,
      slug: product.slug,
    });

    // Track add to cart click
    trackClick(product.id, "add_to_cart");

    toast.success(t("addedToBag"));
  };

  const handleWishlistToggle = () => {
    if (inWishlist) {
      removeFromWishlist(product.id);
      toast.success(t("removedFromWishlist"));
    } else {
      addToWishlist({
        productId: product.id,
        name: displayName,
        price: product.price,
        image: product.images[0]?.url || "/placeholder.jpg",
        slug: product.slug,
      });

      // Track add to wishlist click
      trackClick(product.id, "add_to_wishlist");

      toast.success(t("addedToWishlist"));
    }
  };

  const nextImage = () => {
    setSelectedImage((prev) => (prev + 1) % product.images.length);
  };

  const prevImage = () => {
    setSelectedImage(
      (prev) => (prev - 1 + product.images.length) % product.images.length
    );
  };

  return (
    <div className="pt-24">
      {/* Breadcrumbs */}
      <div className="container-luxury py-4">
        <nav className="flex items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="hover:text-black transition-colors">
            {tCommon("home")}
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-black transition-colors">
            {tCommon("shop")}
          </Link>
          <span>/</span>
          <Link
            href={`/shop?category=${product.category.slug}`}
            className="hover:text-black transition-colors"
          >
            {displayCategoryName}
          </Link>
          <span>/</span>
          <span className="text-black">{displayName}</span>
        </nav>
      </div>

      {/* Product Detail */}
      <div className="container-luxury py-8 lg:py-16">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Images */}
          <div>
            {/* Main Image */}
            <motion.div
              className="relative aspect-square bg-gray-100 mb-4 cursor-zoom-in"
              onClick={() => setIsLightboxOpen(true)}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedImage}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={product.images[selectedImage]?.url || "/placeholder.jpg"}
                    alt={product.images[selectedImage]?.alt || displayName}
                    fill
                    className="object-cover"
                    priority
                  />
                </motion.div>
              </AnimatePresence>

              {/* Badges */}
              <div className="absolute top-4 start-4 flex flex-col gap-2">
                {product.isNew && <Badge variant="new">{t("new")}</Badge>}
                {isOnSale && <Badge variant="sale">{t("sale")}</Badge>}
                {!product.inStock && <Badge variant="soldOut">{t("soldOut")}</Badge>}
              </div>

              {/* Navigation Arrows */}
              {product.images.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      prevImage();
                    }}
                    className="absolute start-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 flex items-center justify-center hover:bg-white transition-colors"
                    aria-label={t("previousImage")}
                  >
                    <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      nextImage();
                    }}
                    className="absolute end-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 flex items-center justify-center hover:bg-white transition-colors"
                    aria-label={t("nextImage")}
                  >
                    <ChevronRight className="w-5 h-5 rtl:rotate-180" />
                  </button>
                </>
              )}
            </motion.div>

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 hide-scrollbar">
                {product.images.map((image, index) => (
                  <button
                    key={image.id}
                    onClick={() => setSelectedImage(index)}
                    className={cn(
                      "relative w-20 h-20 flex-shrink-0 bg-gray-100 transition-all",
                      selectedImage === index
                        ? "ring-2 ring-black"
                        : "opacity-70 hover:opacity-100"
                    )}
                  >
                    <Image
                      src={image.url}
                      alt={image.alt || `${displayName} thumbnail ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="lg:sticky lg:top-32 self-start">
            {/* Category */}
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="text-xs uppercase tracking-widest text-gold hover:underline"
            >
              {displayCategoryName}
            </Link>

            {/* Name */}
            <h1 className="font-heading text-h2 mt-2 mb-4">{displayName}</h1>

            {/* Price */}
            <div className="flex items-center gap-3 mb-4">
              <span
                className={cn(
                  "text-2xl font-medium",
                  isOnSale && "text-red-600"
                )}
              >
                {formatPrice(product.price)}
              </span>
              {isOnSale && (
                <span className="text-lg text-gray-400 line-through">
                  {formatPrice(product.comparePrice!)}
                </span>
              )}
            </div>

            {/* Engagement Badges */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <LiveVisitorsBadge productId={product.id} />
              <StockAlertBadge quantity={product.stockQuantity} variant="compact" />
            </div>

            {/* Description */}
            <p className="text-gray-600 mb-8 leading-relaxed">
              {product.description}
            </p>

            {/* Quantity */}
            <div className="mb-6">
              <label className="text-sm font-medium mb-2 block">{t("quantity")}</label>
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-gray-200">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors"
                    aria-label={t("decreaseQuantity")}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center">{quantity}</span>
                  <button
                    onClick={() =>
                      setQuantity((q) =>
                        Math.min(product.stockQuantity || 99, q + 1)
                      )
                    }
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors"
                    aria-label={t("increaseQuantity")}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {product.inStock && product.stockQuantity <= 5 && (
                  <span className="text-sm text-orange-600">
                    {t("onlyLeft", { count: product.stockQuantity })}
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 mb-8">
              <Button
                size="lg"
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className="flex-1"
              >
                <ShoppingBag className="w-5 h-5 me-2" />
                {product.inStock ? t("addToBag") : t("soldOut")}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleWishlistToggle}
                className="w-14"
              >
                <Heart
                  className={cn(
                    "w-5 h-5",
                    inWishlist && "fill-red-500 text-red-500"
                  )}
                />
              </Button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4 mb-8 py-6 border-y border-gray-100">
              <div className="text-center">
                <Truck className="w-5 h-5 mx-auto mb-2 text-gold" />
                <p className="text-xs">{t("freeShipping")}</p>
              </div>
              <div className="text-center">
                <Shield className="w-5 h-5 mx-auto mb-2 text-gold" />
                <p className="text-xs">{t("authentic")}</p>
              </div>
              <div className="text-center">
                <RotateCcw className="w-5 h-5 mx-auto mb-2 text-gold" />
                <p className="text-xs">{t("easyReturns")}</p>
              </div>
            </div>

            {/* Details Accordion */}
            <Accordion type="single" collapsible defaultValue="details">
              <AccordionItem value="details">
                <AccordionTrigger>{t("productDetails")}</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm text-gray-600">
                    {product.material && (
                      <p>
                        <span className="font-medium text-black">{t("material")}:</span>{" "}
                        {product.material}
                      </p>
                    )}
                    {product.weight && (
                      <p>
                        <span className="font-medium text-black">{t("weight")}:</span>{" "}
                        {product.weight}
                      </p>
                    )}
                    {product.dimensions && (
                      <p>
                        <span className="font-medium text-black">{t("dimensions")}:</span>{" "}
                        {product.dimensions}
                      </p>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="shipping">
                <AccordionTrigger>{t("shippingReturns")}</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>{t("shippingInfo1")}</p>
                    <p>{t("shippingInfo2")}</p>
                    <p>{t("shippingInfo3")}</p>
                    <p>{t("shippingInfo4")}</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="care">
                <AccordionTrigger>{t("careInstructions")}</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>{t("careInfo1")}</p>
                    <p>{t("careInfo2")}</p>
                    <p>{t("careInfo3")}</p>
                    <p>{t("careInfo4")}</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="container-luxury">
        <ReviewSection productSlug={product.slug} />
      </div>

      {/* Product Recommendations */}
      <ProductRecommendations
        productId={product.id}
        className="container-luxury section-padding-sm border-t border-gray-100"
      />

      {/* Recently Viewed */}
      <div className="container-luxury">
        <RecentlyViewed currentProductId={product.id} limit={6} />
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="container-luxury section-padding-sm border-t border-gray-100">
          <h2 className="font-heading text-h3 text-center mb-12">
            {t("youMayAlsoLike")}
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {isLightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
            onClick={() => setIsLightboxOpen(false)}
          >
            <button
              onClick={() => setIsLightboxOpen(false)}
              className="absolute top-6 end-6 text-white hover:text-gold transition-colors"
              aria-label={t("closeLightbox")}
            >
              <X className="w-8 h-8" />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                prevImage();
              }}
              className="absolute start-6 top-1/2 -translate-y-1/2 text-white hover:text-gold transition-colors"
              aria-label={t("previousImage")}
            >
              <ChevronLeft className="w-10 h-10 rtl:rotate-180" />
            </button>

            <div
              className="relative w-full max-w-4xl aspect-square mx-6"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={product.images[selectedImage]?.url || "/placeholder.jpg"}
                alt={product.images[selectedImage]?.alt || displayName}
                fill
                className="object-contain"
              />
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                nextImage();
              }}
              className="absolute end-6 top-1/2 -translate-y-1/2 text-white hover:text-gold transition-colors"
              aria-label={t("nextImage")}
            >
              <ChevronRight className="w-10 h-10 rtl:rotate-180" />
            </button>

            {/* Thumbnails */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
              {product.images.map((_, index) => (
                <button
                  key={index}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedImage(index);
                  }}
                  className={cn(
                    "w-2 h-2 rounded-full transition-colors",
                    selectedImage === index ? "bg-white" : "bg-white/40"
                  )}
                  aria-label={t("viewImage", { number: index + 1 })}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
