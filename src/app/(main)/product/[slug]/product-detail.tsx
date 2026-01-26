"use client";

import * as React from "react";
import Link from "next/link";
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
import { toast } from "sonner";

interface ProductDetailProps {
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
    category: { id: string; name: string; slug: string };
    collections: { collection: { id: string; name: string; slug: string } }[];
  };
  relatedProducts: {
    id: string;
    name: string;
    slug: string;
    price: number;
    comparePrice?: number | null;
    images: { url: string; alt?: string | null }[];
    category: { name: string };
    isNew?: boolean;
    inStock?: boolean;
  }[];
}

export const ProductDetail: React.FC<ProductDetailProps> = ({
  product,
  relatedProducts,
}) => {
  const [selectedImage, setSelectedImage] = React.useState(0);
  const [quantity, setQuantity] = React.useState(1);
  const [isLightboxOpen, setIsLightboxOpen] = React.useState(false);

  const addToCart = useCartStore((state) => state.addItem);
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } =
    useWishlistStore();

  // Track product view (after 2 seconds on page)
  useTrackView({ productId: product.id, source: "direct" });

  const inWishlist = isInWishlist(product.id);
  const isOnSale = product.comparePrice && product.comparePrice > product.price;

  const handleAddToCart = () => {
    if (!product.inStock) {
      toast.error("This item is out of stock");
      return;
    }

    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0]?.url || "/placeholder.jpg",
      quantity,
      slug: product.slug,
    });

    // Track add to cart click
    trackClick(product.id, "add_to_cart");

    toast.success("Added to bag");
  };

  const handleWishlistToggle = () => {
    if (inWishlist) {
      removeFromWishlist(product.id);
      toast.success("Removed from wishlist");
    } else {
      addToWishlist({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0]?.url || "/placeholder.jpg",
        slug: product.slug,
      });

      // Track add to wishlist click
      trackClick(product.id, "add_to_wishlist");

      toast.success("Added to wishlist");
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
            Home
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-black transition-colors">
            Shop
          </Link>
          <span>/</span>
          <Link
            href={`/shop?category=${product.category.slug}`}
            className="hover:text-black transition-colors"
          >
            {product.category.name}
          </Link>
          <span>/</span>
          <span className="text-black">{product.name}</span>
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
                    alt={product.images[selectedImage]?.alt || product.name}
                    fill
                    className="object-cover"
                    priority
                  />
                </motion.div>
              </AnimatePresence>

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.isNew && <Badge variant="new">New</Badge>}
                {isOnSale && <Badge variant="sale">Sale</Badge>}
                {!product.inStock && <Badge variant="soldOut">Sold Out</Badge>}
              </div>

              {/* Navigation Arrows */}
              {product.images.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      prevImage();
                    }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 flex items-center justify-center hover:bg-white transition-colors"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      nextImage();
                    }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 flex items-center justify-center hover:bg-white transition-colors"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-5 h-5" />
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
                      alt={image.alt || `${product.name} thumbnail ${index + 1}`}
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
              {product.category.name}
            </Link>

            {/* Name */}
            <h1 className="font-heading text-h2 mt-2 mb-4">{product.name}</h1>

            {/* Price */}
            <div className="flex items-center gap-3 mb-6">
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

            {/* Description */}
            <p className="text-gray-600 mb-8 leading-relaxed">
              {product.description}
            </p>

            {/* Quantity */}
            <div className="mb-6">
              <label className="text-sm font-medium mb-2 block">Quantity</label>
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-gray-200">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors"
                    aria-label="Decrease quantity"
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
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {product.inStock && product.stockQuantity <= 5 && (
                  <span className="text-sm text-orange-600">
                    Only {product.stockQuantity} left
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
                <ShoppingBag className="w-5 h-5 mr-2" />
                {product.inStock ? "Add to Bag" : "Sold Out"}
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
                <p className="text-xs">Free Shipping</p>
              </div>
              <div className="text-center">
                <Shield className="w-5 h-5 mx-auto mb-2 text-gold" />
                <p className="text-xs">Authentic</p>
              </div>
              <div className="text-center">
                <RotateCcw className="w-5 h-5 mx-auto mb-2 text-gold" />
                <p className="text-xs">Easy Returns</p>
              </div>
            </div>

            {/* Details Accordion */}
            <Accordion type="single" collapsible defaultValue="details">
              <AccordionItem value="details">
                <AccordionTrigger>Product Details</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm text-gray-600">
                    {product.material && (
                      <p>
                        <span className="font-medium text-black">Material:</span>{" "}
                        {product.material}
                      </p>
                    )}
                    {product.weight && (
                      <p>
                        <span className="font-medium text-black">Weight:</span>{" "}
                        {product.weight}
                      </p>
                    )}
                    {product.dimensions && (
                      <p>
                        <span className="font-medium text-black">
                          Dimensions:
                        </span>{" "}
                        {product.dimensions}
                      </p>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="shipping">
                <AccordionTrigger>Shipping & Returns</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>Free shipping on orders over E£5,000.</p>
                    <p>Standard delivery: 3-5 business days.</p>
                    <p>Express delivery available at checkout.</p>
                    <p>30-day returns for unworn items with tags.</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="care">
                <AccordionTrigger>Care Instructions</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>Store in the provided jewelry box.</p>
                    <p>Avoid contact with perfumes and chemicals.</p>
                    <p>Clean gently with a soft cloth.</p>
                    <p>Remove before swimming or bathing.</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="container-luxury section-padding-sm border-t border-gray-100">
          <h2 className="font-heading text-h3 text-center mb-12">
            You May Also Like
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
              className="absolute top-6 right-6 text-white hover:text-gold transition-colors"
              aria-label="Close lightbox"
            >
              <X className="w-8 h-8" />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                prevImage();
              }}
              className="absolute left-6 top-1/2 -translate-y-1/2 text-white hover:text-gold transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-10 h-10" />
            </button>

            <div
              className="relative w-full max-w-4xl aspect-square mx-6"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={product.images[selectedImage]?.url || "/placeholder.jpg"}
                alt={product.images[selectedImage]?.alt || product.name}
                fill
                className="object-contain"
              />
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                nextImage();
              }}
              className="absolute right-6 top-1/2 -translate-y-1/2 text-white hover:text-gold transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-10 h-10" />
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
                  aria-label={`View image ${index + 1}`}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
