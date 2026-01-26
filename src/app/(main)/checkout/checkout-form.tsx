"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageCircle,
  CreditCard,
  ShoppingBag,
  ArrowLeft,
  Check,
  Truck,
  Shield,
} from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { BoxedInput } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const checkoutSchema = z.object({
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  address: z.string().min(5, "Please enter your address"),
  apartment: z.string().optional(),
  city: z.string().min(2, "Please enter your city"),
  governorate: z.string().min(2, "Please select your governorate"),
  postalCode: z.string().optional(),
  notes: z.string().optional(),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

const governorates = [
  "Cairo",
  "Giza",
  "Alexandria",
  "Aswan",
  "Asyut",
  "Beheira",
  "Beni Suef",
  "Dakahlia",
  "Damietta",
  "Faiyum",
  "Gharbia",
  "Ismailia",
  "Kafr El Sheikh",
  "Luxor",
  "Matruh",
  "Minya",
  "Monufia",
  "New Valley",
  "North Sinai",
  "Port Said",
  "Qalyubia",
  "Qena",
  "Red Sea",
  "Sharqia",
  "Sohag",
  "South Sinai",
  "Suez",
];

interface UserData {
  email: string;
  name: string | null;
  phone: string | null;
  address: {
    name: string;
    phone: string;
    street: string;
    city: string;
    governorate: string;
    postalCode: string | null;
  } | null;
}

interface CheckoutFormProps {
  whatsappEnabled: boolean;
  whatsappNumber: string;
  paymobEnabled: boolean;
  userData?: UserData | null;
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({
  whatsappEnabled,
  whatsappNumber,
  paymobEnabled,
  userData,
}) => {
  const router = useRouter();
  const { items, getTotal, clearCart } = useCartStore();
  const [paymentMethod, setPaymentMethod] = React.useState<
    "whatsapp" | "paymob" | null
  >(whatsappEnabled ? "whatsapp" : paymobEnabled ? "paymob" : null);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [orderComplete, setOrderComplete] = React.useState(false);
  const [recoveryDiscount, setRecoveryDiscount] = React.useState<{
    code: string;
    percentage: number;
  } | null>(null);
  const [hasTrackedAbandoned, setHasTrackedAbandoned] = React.useState(false);

  const subtotal = getTotal();
  const discountAmount = recoveryDiscount ? subtotal * (recoveryDiscount.percentage / 100) : 0;
  const shippingFee = subtotal >= 5000 ? 0 : 50;
  const total = subtotal - discountAmount + shippingFee;

  // Check for recovery discount on mount
  React.useEffect(() => {
    const stored = sessionStorage.getItem("recoveryDiscount");
    if (stored) {
      try {
        const discount = JSON.parse(stored);
        setRecoveryDiscount(discount);
      } catch {
        // Invalid stored data
      }
    }
  }, []);

  // Pre-fill form with user data
  const getDefaultValues = () => {
    if (!userData) return {};

    const nameParts = userData.name?.split(" ") || [];
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    return {
      firstName: userData.address?.name?.split(" ")[0] || firstName,
      lastName: userData.address?.name?.split(" ").slice(1).join(" ") || lastName,
      email: userData.email,
      phone: userData.address?.phone || userData.phone || "",
      address: userData.address?.street || "",
      city: userData.address?.city || "",
      governorate: userData.address?.governorate || "",
      postalCode: userData.address?.postalCode || "",
    };
  };

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: getDefaultValues(),
  });

  const governorateValue = watch("governorate");
  const emailValue = watch("email");
  const phoneValue = watch("phone");

  // Track abandoned cart when email/phone is entered
  React.useEffect(() => {
    if (hasTrackedAbandoned || items.length === 0) return;
    if (!emailValue && !phoneValue) return;

    const trackAbandonedCart = async () => {
      try {
        await fetch("/api/abandoned-cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: emailValue,
            phone: phoneValue,
            items: items.map((item) => ({
              productId: item.productId,
              name: item.name,
              price: item.price,
              quantity: item.quantity,
              size: item.size,
              image: item.image,
              slug: item.slug,
            })),
            totalValue: subtotal,
          }),
        });
        setHasTrackedAbandoned(true);
      } catch (error) {
        console.error("Failed to track abandoned cart:", error);
      }
    };

    // Debounce the tracking
    const timer = setTimeout(trackAbandonedCart, 2000);
    return () => clearTimeout(timer);
  }, [emailValue, phoneValue, items, subtotal, hasTrackedAbandoned]);

  const generateWhatsAppMessage = (data: CheckoutFormData) => {
    const itemsList = items
      .map(
        (item) =>
          `• ${item.name}${item.size ? ` (Size: ${item.size})` : ""} x${item.quantity} - ${formatPrice(item.price * item.quantity)}`
      )
      .join("\n");

    const discountLine = recoveryDiscount
      ? `Discount (${recoveryDiscount.percentage}%): -${formatPrice(discountAmount)}\n`
      : "";

    const message = `*New Order from Femlura*

*Customer Details:*
Name: ${data.firstName} ${data.lastName}
Email: ${data.email}
Phone: ${data.phone}

*Shipping Address:*
${data.address}${data.apartment ? `, ${data.apartment}` : ""}
${data.city}, ${data.governorate}${data.postalCode ? ` ${data.postalCode}` : ""}

*Order Items:*
${itemsList}

*Order Summary:*
Subtotal: ${formatPrice(subtotal)}
${discountLine}Shipping: ${shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
*Total: ${formatPrice(total)}*

${data.notes ? `*Notes:* ${data.notes}` : ""}`;

    return encodeURIComponent(message);
  };

  const onSubmit = async (data: CheckoutFormData) => {
    if (!paymentMethod) {
      toast.error("Please select a payment method");
      return;
    }

    setIsProcessing(true);

    try {
      if (paymentMethod === "whatsapp") {
        // Create order in database
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...data,
            items: items.map((item) => ({
              productId: item.productId,
              name: item.name,
              price: item.price,
              quantity: item.quantity,
              size: item.size,
            })),
            subtotal,
            shippingFee,
            total,
            discountAmount: discountAmount > 0 ? discountAmount : undefined,
            recoveryCode: recoveryDiscount?.code,
            paymentMethod: "whatsapp",
            status: "pending",
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to create order");
        }

        // Open WhatsApp
        const message = generateWhatsAppMessage(data);
        const cleanNumber = whatsappNumber.replace(/[^0-9]/g, "");
        window.open(`https://wa.me/${cleanNumber}?text=${message}`, "_blank");

        // Clear recovery discount from session storage
        sessionStorage.removeItem("recoveryDiscount");

        clearCart();
        setOrderComplete(true);
      } else if (paymentMethod === "paymob") {
        // PayMob integration placeholder
        toast.error("PayMob integration coming soon");
      }
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Empty cart state
  if (items.length === 0 && !orderComplete) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-8 h-8 text-gray-400" />
        </div>
        <h2 className="font-heading text-2xl mb-2">Your bag is empty</h2>
        <p className="text-gray-500 mb-8">
          Add some items to your bag before checking out.
        </p>
        <Button asChild>
          <Link href="/shop">Continue Shopping</Link>
        </Button>
      </div>
    );
  }

  // Order complete state
  if (orderComplete) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-16 max-w-lg mx-auto"
      >
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
          <Check className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="font-heading text-2xl mb-4">Order Placed Successfully!</h2>
        <p className="text-gray-600 mb-8">
          Thank you for your order. We've opened WhatsApp for you to confirm
          your order with our team. If the window didn't open, please contact us
          directly.
        </p>
        <div className="space-y-3">
          <Button asChild fullWidth>
            <a
              href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Contact via WhatsApp
            </a>
          </Button>
          <Button variant="outline" asChild fullWidth>
            <Link href="/shop">Continue Shopping</Link>
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="grid lg:grid-cols-5 gap-12">
      {/* Form Section */}
      <div className="lg:col-span-3">
        <Link
          href="/cart"
          className="inline-flex items-center text-sm text-gray-600 hover:text-black transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Cart
        </Link>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Contact Information */}
          <section>
            <h2 className="font-heading text-xl mb-6">Contact Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <BoxedInput
                label="First Name *"
                placeholder="Your first name"
                error={errors.firstName?.message}
                {...register("firstName")}
              />
              <BoxedInput
                label="Last Name *"
                placeholder="Your last name"
                error={errors.lastName?.message}
                {...register("lastName")}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <BoxedInput
                label="Email *"
                type="email"
                placeholder="your@email.com"
                error={errors.email?.message}
                {...register("email")}
              />
              <BoxedInput
                label="Phone *"
                type="tel"
                placeholder="+20 xxx xxx xxxx"
                error={errors.phone?.message}
                {...register("phone")}
              />
            </div>
          </section>

          {/* Shipping Address */}
          <section>
            <h2 className="font-heading text-xl mb-6">Shipping Address</h2>
            <div className="space-y-4">
              <BoxedInput
                label="Address *"
                placeholder="Street address"
                error={errors.address?.message}
                {...register("address")}
              />
              <BoxedInput
                label="Apartment, suite, etc. (optional)"
                placeholder="Apt, suite, unit, building, floor"
                {...register("apartment")}
              />
              <div className="grid sm:grid-cols-2 gap-4">
                <BoxedInput
                  label="City *"
                  placeholder="City"
                  error={errors.city?.message}
                  {...register("city")}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Governorate *
                  </label>
                  <Select
                    value={governorateValue}
                    onValueChange={(value) => setValue("governorate", value)}
                  >
                    <SelectTrigger error={errors.governorate?.message}>
                      <SelectValue placeholder="Select governorate" />
                    </SelectTrigger>
                    <SelectContent>
                      {governorates.map((gov) => (
                        <SelectItem key={gov} value={gov}>
                          {gov}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.governorate && (
                    <p className="mt-1.5 text-sm text-red-500">
                      {errors.governorate.message}
                    </p>
                  )}
                </div>
              </div>
              <BoxedInput
                label="Postal Code (optional)"
                placeholder="Postal code"
                {...register("postalCode")}
              />
            </div>
          </section>

          {/* Order Notes */}
          <section>
            <Textarea
              label="Order Notes (optional)"
              placeholder="Any special instructions for your order..."
              {...register("notes")}
            />
          </section>

          {/* Payment Method */}
          <section>
            <h2 className="font-heading text-xl mb-6">Payment Method</h2>
            <div className="space-y-3">
              {whatsappEnabled && (
                <label
                  className={`flex items-start gap-4 p-4 border cursor-pointer transition-colors ${
                    paymentMethod === "whatsapp"
                      ? "border-gold bg-champagne-light/50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="whatsapp"
                    checked={paymentMethod === "whatsapp"}
                    onChange={() => setPaymentMethod("whatsapp")}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <MessageCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium">Order via WhatsApp</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Complete your order through WhatsApp. Our team will
                      confirm your order and arrange payment.
                    </p>
                  </div>
                </label>
              )}

              {paymobEnabled && (
                <label
                  className={`flex items-start gap-4 p-4 border cursor-pointer transition-colors ${
                    paymentMethod === "paymob"
                      ? "border-gold bg-champagne-light/50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="paymob"
                    checked={paymentMethod === "paymob"}
                    onChange={() => setPaymentMethod("paymob")}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <CreditCard className="w-5 h-5 text-blue-600" />
                      <span className="font-medium">Pay Online</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Secure payment via PayMob. Pay with card or mobile wallet.
                    </p>
                  </div>
                </label>
              )}

              {!whatsappEnabled && !paymobEnabled && (
                <p className="text-gray-500 italic">
                  No payment methods available. Please contact us directly.
                </p>
              )}
            </div>
          </section>

          {/* Submit */}
          <Button
            type="submit"
            size="lg"
            fullWidth
            isLoading={isProcessing}
            disabled={!paymentMethod}
          >
            {paymentMethod === "whatsapp" && (
              <>
                <MessageCircle className="w-4 h-4 mr-2" />
                Complete Order via WhatsApp
              </>
            )}
            {paymentMethod === "paymob" && (
              <>
                <CreditCard className="w-4 h-4 mr-2" />
                Proceed to Payment
              </>
            )}
            {!paymentMethod && "Select Payment Method"}
          </Button>
        </form>
      </div>

      {/* Order Summary */}
      <div className="lg:col-span-2">
        <div className="bg-gray-50 p-6 lg:p-8 sticky top-32">
          <h2 className="font-heading text-xl mb-6">Order Summary</h2>

          {/* Items */}
          <div className="space-y-4 mb-6">
            {items.map((item) => (
              <div key={item.id} className="flex gap-4">
                <div className="relative w-16 h-20 bg-gray-200 flex-shrink-0">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                  <span className="absolute -top-2 -right-2 w-5 h-5 bg-gray-600 text-white text-xs flex items-center justify-center rounded-full">
                    {item.quantity}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{item.name}</p>
                  {item.size && (
                    <p className="text-xs text-gray-500">Size: {item.size}</p>
                  )}
                  <p className="text-sm text-gray-600 mt-1">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="space-y-3 text-sm border-t border-gray-200 pt-6">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {recoveryDiscount && (
              <div className="flex justify-between text-green-600">
                <span>Discount ({recoveryDiscount.percentage}%)</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-600">Shipping</span>
              <span>
                {shippingFee === 0 ? (
                  <span className="text-green-600">Free</span>
                ) : (
                  formatPrice(shippingFee)
                )}
              </span>
            </div>
            {shippingFee > 0 && (
              <p className="text-xs text-gray-500">
                Free shipping on orders over E£5,000
              </p>
            )}
          </div>

          <div className="border-t border-gray-200 mt-4 pt-4">
            <div className="flex justify-between text-lg font-medium">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="mt-8 pt-6 border-t border-gray-200 space-y-3">
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Truck className="w-4 h-4 text-gold" />
              <span>Free shipping on orders over E£5,000</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Shield className="w-4 h-4 text-gold" />
              <span>Secure checkout & authentic products</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
