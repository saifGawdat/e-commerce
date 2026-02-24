"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { useUIStore } from "@/store/ui-store";
import { useCartStore } from "@/store/cart-store";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";

export const CartDrawer: React.FC = () => {
  const t = useTranslations("cart");
  const locale = useLocale();
  const { isCartOpen, setCartOpen } = useUIStore();
  const { items, removeItem, updateQuantity, getTotal } = useCartStore();

  const total = getTotal();
  const drawerSide = locale === "ar" ? "left" : "right";

  return (
    <Drawer
      isOpen={isCartOpen}
      onClose={() => setCartOpen(false)}
      title={t("title", { count: items.length })}
      side={drawerSide}
    >
      <div className="flex flex-col h-full">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-1 px-6 py-12">
            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-6">
              <ShoppingBag className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="font-heading text-xl mb-2">{t("emptyTitle")}</h3>
            <p className="text-gray-500 text-center mb-8">
              {t("emptyDescription")}
            </p>
            <Button variant="secondary" asChild>
              <Link href="/shop" onClick={() => setCartOpen(false)}>
                {t("continueShopping")}
              </Link>
            </Button>
          </div>
        ) : (
          <>
            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="space-y-6">
                {items.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    className="flex gap-4"
                  >
                    {/* Image */}
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="relative w-24 h-32 bg-gray-100 flex-shrink-0 image-zoom"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </Link>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="block"
                      >
                        <h4 className="font-medium text-sm truncate hover:text-gold transition-colors">
                          {item.name}
                        </h4>
                      </Link>
                      {item.size && (
                        <p className="text-xs text-gray-500 mt-1">
                          {t("size", { size: item.size })}
                        </p>
                      )}
                      <p className="text-sm font-medium mt-2">
                        {formatPrice(item.price)}
                      </p>

                      {/* Quantity */}
                      <div className="flex items-center gap-3 mt-3">
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          className="w-7 h-7 border border-gray-200 flex items-center justify-center hover:border-black transition-colors"
                          aria-label={t("decreaseQuantity")}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-sm w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="w-7 h-7 border border-gray-200 flex items-center justify-center hover:border-black transition-colors"
                          aria-label={t("increaseQuantity")}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="ms-auto p-1 text-gray-400 hover:text-red-500 transition-colors"
                          aria-label={t("removeItem")}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-100 px-6 py-6 space-y-4 bg-white">
              <div className="flex items-center justify-between text-lg">
                <span>{t("subtotal")}</span>
                <span className="font-medium">{formatPrice(total)}</span>
              </div>
              <p className="text-xs text-gray-500">{t("shippingNote")}</p>
              <div className="space-y-3">
                <Button fullWidth asChild>
                  <Link href="/checkout" onClick={() => setCartOpen(false)}>
                    {t("proceedToCheckout")}
                  </Link>
                </Button>
                <Button variant="outline" fullWidth asChild>
                  <Link href="/cart" onClick={() => setCartOpen(false)}>
                    {t("viewBag")}
                  </Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </Drawer>
  );
};
