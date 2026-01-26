"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { cn, formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    comparePrice?: number | null;
    images: { url: string; alt?: string | null }[];
    category: { name: string };
    isNew?: boolean;
    inStock?: boolean;
  };
  onQuickView?: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onQuickView,
}) => {
  const [isHovered, setIsHovered] = React.useState(false);
  const addToCart = useCartStore((state) => state.addItem);
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } =
    useWishlistStore();

  const inWishlist = isInWishlist(product.id);
  const mainImage = product.images[0]?.url || "/placeholder.jpg";
  const hoverImage = product.images[1]?.url || mainImage;
  const isOnSale = product.comparePrice && product.comparePrice > product.price;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!product.inStock) {
      toast.error("This item is out of stock");
      return;
    }

    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: mainImage,
      quantity: 1,
      slug: product.slug,
    });
    toast.success("Added to bag");
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (inWishlist) {
      removeFromWishlist(product.id);
      toast.success("Removed from wishlist");
    } else {
      addToWishlist({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: mainImage,
        slug: product.slug,
      });
      toast.success("Added to wishlist");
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
            alt={product.images[0]?.alt || product.name}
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
            alt={product.name}
            fill
            className={cn(
              "object-cover transition-opacity duration-500",
              isHovered ? "opacity-100" : "opacity-0"
            )}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {product.isNew && <Badge variant="new">New</Badge>}
            {isOnSale && <Badge variant="sale">Sale</Badge>}
            {!product.inStock && <Badge variant="soldOut">Sold Out</Badge>}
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
              aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
            >
              <Heart
                className={cn("w-4 h-4", inWishlist && "fill-current")}
              />
            </button>
            {onQuickView && (
              <button
                onClick={handleQuickView}
                className="w-9 h-9 bg-white flex items-center justify-center shadow-md text-gray-600 hover:text-black transition-colors"
                aria-label="Quick view"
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
                  ? "bg-black text-white hover:bg-gold hover:text-black"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              )}
            >
              <ShoppingBag className="w-4 h-4" />
              {product.inStock ? "Add to Bag" : "Sold Out"}
            </button>
          </div>
        </div>

        {/* Product Info */}
        <div className="text-center">
          <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">
            {product.category.name}
          </p>
          <h3 className="font-medium text-black group-hover:text-gold transition-colors mb-2 line-clamp-1">
            {product.name}
          </h3>
          <div className="flex items-center justify-center gap-2">
            <span className={cn(isOnSale && "text-red-600")}>
              {formatPrice(product.price)}
            </span>
            {isOnSale && (
              <span className="text-gray-400 line-through text-sm">
                {formatPrice(product.comparePrice!)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};
