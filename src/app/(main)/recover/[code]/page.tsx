"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ShoppingBag, Gift, ArrowRight, AlertCircle } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size?: string;
  image?: string;
  slug?: string;
}

interface AbandonedCart {
  id: string;
  items: CartItem[];
  totalValue: number;
  discountPct: number | null;
  recoveryCode: string;
}

export default function RecoverPage() {
  const params = useParams();
  const router = useRouter();
  const code = params.code as string;
  const addToCart = useCartStore((state) => state.addItem);
  const clearCart = useCartStore((state) => state.clearCart);

  const [cart, setCart] = React.useState<AbandonedCart | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [isRestoring, setIsRestoring] = React.useState(false);

  React.useEffect(() => {
    const fetchCart = async () => {
      try {
        const response = await fetch(`/api/abandoned-cart?code=${code}`);
        const data = await response.json();

        if (!response.ok) {
          setError(data.error || "Failed to load cart");
          return;
        }

        setCart(data.cart);
      } catch {
        setError("Failed to load cart");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCart();
  }, [code]);

  const handleRestoreCart = async () => {
    if (!cart) return;

    setIsRestoring(true);
    try {
      // Clear current cart and add items
      clearCart();

      for (const item of cart.items) {
        addToCart({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          size: item.size,
          image: item.image || "/placeholder.jpg",
          slug: item.slug || item.productId,
        });
      }

      // Store discount code in session storage for checkout
      if (cart.discountPct) {
        sessionStorage.setItem(
          "recoveryDiscount",
          JSON.stringify({
            code: cart.recoveryCode,
            percentage: cart.discountPct,
          })
        );
      }

      toast.success("Cart restored successfully!");
      router.push("/checkout");
    } catch {
      toast.error("Failed to restore cart");
    } finally {
      setIsRestoring(false);
    }
  };

  const discountedTotal = cart
    ? cart.discountPct
      ? Number(cart.totalValue) * (1 - cart.discountPct / 100)
      : Number(cart.totalValue)
    : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center py-20 px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h1 className="font-heading text-2xl mb-2">Oops!</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <Button asChild>
            <Link href="/shop">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!cart) {
    return null;
  }

  return (
    <div className="min-h-screen py-20 px-4">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8 text-gold" />
          </div>
          <h1 className="font-heading text-3xl mb-2">Welcome Back!</h1>
          <p className="text-gray-600">
            We saved your cart. Ready to complete your purchase?
          </p>
        </motion.div>

        {/* Discount Badge */}
        {cart.discountPct && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-gold/10 border border-gold/30 rounded-lg p-4 mb-6 text-center"
          >
            <div className="flex items-center justify-center gap-2 text-gold">
              <Gift className="w-5 h-5" />
              <span className="font-medium">Special Offer!</span>
            </div>
            <p className="text-2xl font-bold mt-1">{cart.discountPct}% OFF</p>
            <p className="text-sm text-gray-600">
              Your exclusive discount has been applied
            </p>
          </motion.div>
        )}

        {/* Cart Items */}
        <div className="bg-white border border-gray-100 rounded-lg p-6 mb-6">
          <h2 className="font-medium mb-4">Your Items</h2>
          <div className="space-y-4">
            {cart.items.map((item, index) => (
              <div key={index} className="flex gap-4">
                <div className="w-16 h-20 bg-gray-100 relative flex-shrink-0">
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{item.name}</p>
                  {item.size && (
                    <p className="text-sm text-gray-500">Size: {item.size}</p>
                  )}
                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                </div>
                <p className="font-medium">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="border-t border-gray-100 mt-4 pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span>{formatPrice(Number(cart.totalValue))}</span>
            </div>
            {cart.discountPct && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Discount ({cart.discountPct}%)</span>
                <span>
                  -{formatPrice(Number(cart.totalValue) * (cart.discountPct / 100))}
                </span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-100">
              <span>Total</span>
              <span>{formatPrice(discountedTotal)}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Button
            size="lg"
            fullWidth
            onClick={handleRestoreCart}
            isLoading={isRestoring}
          >
            Restore Cart & Checkout
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
          <Button variant="outline" size="lg" fullWidth asChild>
            <Link href="/shop">Continue Shopping Instead</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
