"use client";

import * as React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useWishlistStore } from "@/store/wishlist-store";
import { useCartStore } from "@/store/cart-store";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function WishlistPage() {
  const t = useTranslations("wishlist");
  const { items, removeItem, clearWishlist } = useWishlistStore();
  const addToCart = useCartStore((state) => state.addItem);

  const handleMoveToCart = (item: typeof items[0]) => {
    addToCart({
      productId: item.productId,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: 1,
      slug: item.slug,
    });
    removeItem(item.productId);
    toast.success(t("movedToBag"));
  };

  return (
    <div className="pt-24">
      {/* Hero */}
      <div className="bg-champagne-light py-16 text-center">
        <div className="container-luxury">
          <h1 className="font-heading text-h1 mb-2">{t("title")}</h1>
          <p className="text-gray-600">
            {items.length} {items.length === 1 ? t("itemsSaved", { count: 1 }) : t("itemsSaved", { count: items.length })}
          </p>
        </div>
      </div>

      <div className="container-luxury section-padding-sm">
        {items.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-6">
              <Heart className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="font-heading text-2xl mb-2">{t("empty")}</h2>
            <p className="text-gray-500 mb-8">
              {t("emptyDescription")}
            </p>
            <Button asChild>
              <Link href="/shop">{t("explore")}</Link>
            </Button>
          </div>
        ) : (
          <>
            {/* Actions */}
            <div className="flex justify-end mb-8">
              <Button variant="ghost" onClick={clearWishlist}>
                {t("clearAll")}
              </Button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              <AnimatePresence>
                {items.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="group"
                  >
                    <div className="relative aspect-product bg-gray-100 mb-4">
                      <Link href={`/product/${item.slug}`}>
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </Link>

                      {/* Remove Button */}
                      <button
                        onClick={() => {
                          removeItem(item.productId);
                          toast.success(t("removedFromWishlist"));
                        }}
                        className="absolute top-3 end-3 w-9 h-9 bg-white flex items-center justify-center shadow-md text-gray-600 hover:text-red-500 transition-colors"
                        aria-label={t("removeFromWishlist")}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      {/* Add to Cart */}
                      <div className="absolute bottom-0 left-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleMoveToCart(item)}
                          className="w-full bg-black text-white py-3 text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-gold hover:text-black transition-colors"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          {t("moveToBag")}
                        </button>
                      </div>
                    </div>

                    <div className="text-center">
                      <Link
                        href={`/product/${item.slug}`}
                        className="font-medium text-black hover:text-gold transition-colors line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <p className="text-gray-600 mt-1">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
