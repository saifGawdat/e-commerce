"use client";

import * as React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Plus, Minus, Trash2, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCartStore } from "@/store/cart-store";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function CartPage() {
  const t = useTranslations("cart");
  const tCommon = useTranslations("common");
  const { items, removeItem, updateQuantity, getTotal, clearCart } = useCartStore();
  const total = getTotal();
  const shippingFee = total >= 5000 ? 0 : 50;
  const grandTotal = total + shippingFee;

  return (
    <div className="pt-24">
      {/* Hero */}
      <div className="bg-champagne-light py-16 text-center">
        <div className="container-luxury">
          <h1 className="font-heading text-h1 mb-2">{t("pageTitle")}</h1>
          <p className="text-gray-600">
            {items.length} {items.length === 1 ? tCommon("cart") : tCommon("cart")}
          </p>
        </div>
      </div>

      <div className="container-luxury section-padding-sm">
        {items.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="font-heading text-2xl mb-2">{t("emptyTitle")}</h2>
            <p className="text-gray-500 mb-8">
              {t("emptyDescription")}
            </p>
            <Button asChild>
              <Link href="/shop">{t("continueShopping")}</Link>
            </Button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-heading text-xl">{t("yourItems")}</h2>
                <Button variant="ghost" onClick={clearCart} className="text-sm">
                  {t("clearAll")}
                </Button>
              </div>

              <div className="divide-y divide-gray-100">
                <AnimatePresence>
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex gap-6 py-6"
                    >
                      {/* Image */}
                      <Link
                        href={`/product/${item.slug}`}
                        className="relative w-28 h-36 bg-gray-100 flex-shrink-0"
                      >
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </Link>

                      {/* Details */}
                      <div className="flex-1 flex flex-col">
                        <Link
                          href={`/product/${item.slug}`}
                          className="font-medium hover:text-gold transition-colors"
                        >
                          {item.name}
                        </Link>
                        {item.size && (
                          <p className="text-sm text-gray-500 mt-1">
                            {t("size", { size: item.size })}
                          </p>
                        )}
                        <p className="text-gray-800 mt-2">
                          {formatPrice(item.price)}
                        </p>

                        <div className="flex items-center justify-between mt-auto">
                          {/* Quantity */}
                          <div className="flex items-center border border-gray-200">
                            <button
                              onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                              }
                              className="w-9 h-9 flex items-center justify-center hover:bg-gray-50 transition-colors"
                              aria-label={t("decreaseQuantity")}
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-10 text-center text-sm">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                              className="w-9 h-9 flex items-center justify-center hover:bg-gray-50 transition-colors"
                              aria-label={t("increaseQuantity")}
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Remove */}
                          <button
                            onClick={() => removeItem(item.id)}
                            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                            aria-label={t("removeItem")}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Line Total */}
                      <div className="text-end">
                        <p className="font-medium">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-gray-50 p-6 lg:p-8 sticky top-32">
                <h2 className="font-heading text-xl mb-6">{t("orderSummary")}</h2>

                <div className="space-y-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t("subtotal")}</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t("shipping")}</span>
                    <span>
                      {shippingFee === 0 ? (
                        <span className="text-green-600">{t("free")}</span>
                      ) : (
                        formatPrice(shippingFee)
                      )}
                    </span>
                  </div>
                  {shippingFee > 0 && (
                    <p className="text-xs text-gray-500">
                      {t("freeShippingOver", { amount: "5,000" })}
                    </p>
                  )}
                </div>

                <div className="border-t border-gray-200 mt-6 pt-6">
                  <div className="flex justify-between text-lg font-medium">
                    <span>{t("total")}</span>
                    <span>{formatPrice(grandTotal)}</span>
                  </div>
                </div>

                <div className="mt-8 space-y-3">
                  <Button fullWidth size="lg" asChild>
                    <Link href="/checkout">
                      {t("proceedToCheckout")}
                      <ArrowRight className="w-4 h-4 ms-2" />
                    </Link>
                  </Button>
                  <Button variant="outline" fullWidth asChild>
                    <Link href="/shop">{t("continueShopping")}</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
