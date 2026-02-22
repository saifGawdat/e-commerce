"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import {
  MessageCircle,
  CreditCard,
  Banknote,
  ShoppingBag,
  ArrowLeft,
  Check,
  Truck,
  Shield,
  Tag,
  X,
  Loader2,
  Award,
  Gift,
  Coins,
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
import type { DiscountType } from "@prisma/client";

const checkoutSchema = (t: (key: string) => string) =>
  z.object({
    firstName: z.string().min(2, t("validation.firstNameRequired")),
    lastName: z.string().min(2, t("validation.lastNameRequired")),
    email: z.string().email(t("validation.invalidEmail")),
    phone: z.string().min(10, t("validation.invalidPhone")),
    address: z.string().min(5, t("validation.addressRequired")),
    apartment: z.string().optional(),
    city: z.string().min(2, t("validation.cityRequired")),
    governorate: z.string().min(2, t("validation.governorateRequired")),
    postalCode: z.string().optional(),
    notes: z.string().optional(),
  });

type CheckoutFormData = z.infer<ReturnType<typeof checkoutSchema>>;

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

interface AppliedCoupon {
  code: string;
  discount: number;
  freeShipping: boolean;
  discountType: DiscountType;
  autoApply?: boolean;
}

interface LoyaltyData {
  balance: number;
  redemptionRate: number;
  minRedemption: number;
  maxRedemptionPct: number;
}

interface GiftCardData {
  code: string;
  balance: number;
}

interface CheckoutFormProps {
  whatsappEnabled: boolean;
  whatsappNumber: string;
  paymobEnabled: boolean;
  codEnabled: boolean;
  userData?: UserData | null;
  shippingFeeBase?: number;
  freeShippingThreshold?: number;
  loyaltyEnabled?: boolean;
  giftCardsEnabled?: boolean;
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({
  whatsappEnabled,
  whatsappNumber,
  paymobEnabled,
  codEnabled,
  userData,
  shippingFeeBase = 50,
  freeShippingThreshold = 5000,
  loyaltyEnabled = false,
  giftCardsEnabled = false,
}) => {
  const t = useTranslations("checkout");
  const router = useRouter();
  const { items, getTotal, clearCart } = useCartStore();
  const [paymentMethod, setPaymentMethod] = React.useState<
    "whatsapp" | "paymob" | "cod" | null
  >(whatsappEnabled ? "whatsapp" : paymobEnabled ? "paymob" : codEnabled ? "cod" : null);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [orderComplete, setOrderComplete] = React.useState(false);
  const [completedPaymentMethod, setCompletedPaymentMethod] = React.useState<string | null>(null);
  const [hasTrackedAbandoned, setHasTrackedAbandoned] = React.useState(false);

  // Coupon state
  const [couponCode, setCouponCode] = React.useState("");
  const [appliedCoupon, setAppliedCoupon] = React.useState<AppliedCoupon | null>(null);
  const [couponError, setCouponError] = React.useState<string | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = React.useState(false);
  const [isRecoveryContext, setIsRecoveryContext] = React.useState(false);

  // Loyalty points state
  const [loyaltyData, setLoyaltyData] = React.useState<LoyaltyData | null>(null);
  const [pointsToRedeem, setPointsToRedeem] = React.useState(0);
  const [isLoadingLoyalty, setIsLoadingLoyalty] = React.useState(false);

  // Gift card state
  const [giftCardCodeInput, setGiftCardCodeInput] = React.useState("");
  const [appliedGiftCard, setAppliedGiftCard] = React.useState<GiftCardData | null>(null);
  const [giftCardAmountToUse, setGiftCardAmountToUse] = React.useState(0);
  const [giftCardError, setGiftCardError] = React.useState<string | null>(null);
  const [isValidatingGiftCard, setIsValidatingGiftCard] = React.useState(false);

  const subtotal = getTotal();
  const discountAmount = appliedCoupon?.discount || 0;

  // Calculate points discount
  const pointsDiscount = loyaltyData
    ? pointsToRedeem * loyaltyData.redemptionRate
    : 0;

  // Calculate shipping - check if coupon grants free shipping
  const baseShipping = subtotal >= freeShippingThreshold ? 0 : shippingFeeBase;
  const shippingFee = appliedCoupon?.freeShipping ? 0 : baseShipping;

  // Calculate total with all discounts
  const totalBeforeGiftCard = subtotal - discountAmount - pointsDiscount + shippingFee;
  const giftCardDiscount = Math.min(giftCardAmountToUse, totalBeforeGiftCard);
  const total = totalBeforeGiftCard - giftCardDiscount;

  // Fetch loyalty points balance
  React.useEffect(() => {
    if (loyaltyEnabled && userData) {
      setIsLoadingLoyalty(true);
      fetch("/api/loyalty/balance")
        .then((res) => res.json())
        .then((data) => {
          if (!data.error) {
            setLoyaltyData({
              balance: data.balance,
              redemptionRate: data.redemptionRate,
              minRedemption: data.minRedemption,
              maxRedemptionPct: data.maxRedemptionPct,
            });
          }
        })
        .catch(console.error)
        .finally(() => setIsLoadingLoyalty(false));
    }
  }, [loyaltyEnabled, userData]);

  // Calculate max redeemable points
  const maxRedeemablePoints = React.useMemo(() => {
    if (!loyaltyData) return 0;
    const maxByBalance = loyaltyData.balance;
    const maxByPercent = Math.floor(
      ((subtotal - discountAmount) * loyaltyData.maxRedemptionPct) /
        100 /
        loyaltyData.redemptionRate
    );
    return Math.min(maxByBalance, maxByPercent);
  }, [loyaltyData, subtotal, discountAmount]);

  // Validate gift card
  const validateGiftCard = async () => {
    if (!giftCardCodeInput.trim()) {
      setGiftCardError(t("toast.enterGiftCardCode"));
      return;
    }

    setIsValidatingGiftCard(true);
    setGiftCardError(null);

    try {
      const response = await fetch("/api/gift-cards/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: giftCardCodeInput.trim() }),
      });

      const result = await response.json();

      if (!result.valid) {
        setGiftCardError(result.error || "Invalid gift card");
        return;
      }

      setAppliedGiftCard({
        code: result.code,
        balance: result.balance,
      });
      setGiftCardAmountToUse(Math.min(result.balance, totalBeforeGiftCard));
      setGiftCardError(null);
      toast.success(t("toast.giftCardApplied"));
    } catch {
      setGiftCardError(t("toast.giftCardError"));
    } finally {
      setIsValidatingGiftCard(false);
    }
  };

  const removeGiftCard = () => {
    setAppliedGiftCard(null);
    setGiftCardCodeInput("");
    setGiftCardAmountToUse(0);
    setGiftCardError(null);
  };

  // Check for recovery coupon on mount
  React.useEffect(() => {
    const stored = sessionStorage.getItem("recoveryCoupon");
    if (stored) {
      try {
        const couponData = JSON.parse(stored);
        if (couponData.code && couponData.autoApply) {
          setCouponCode(couponData.code);
          setIsRecoveryContext(true);
          // Auto-apply will happen via the validate effect
        }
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
    resolver: zodResolver(checkoutSchema(t)),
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

  // Auto-apply coupon when code is set from recovery and email is available
  React.useEffect(() => {
    if (couponCode && emailValue && isRecoveryContext && !appliedCoupon) {
      validateAndApplyCoupon();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [couponCode, emailValue, isRecoveryContext]);

  const validateAndApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError(t("toast.couponError"));
      return;
    }

    if (!emailValue) {
      setCouponError(t("toast.enterEmailFirst"));
      return;
    }

    setIsValidatingCoupon(true);
    setCouponError(null);

    try {
      const response = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode.trim().toUpperCase(),
          items: items.map((item) => ({
            productId: item.productId,
            categoryId: "", // Will be enriched by API
            price: item.price,
            quantity: item.quantity,
          })),
          subtotal,
          email: emailValue,
          isRecoveryContext,
        }),
      });

      const result = await response.json();

      if (!result.valid) {
        setCouponError(result.error || "Invalid coupon code");
        setAppliedCoupon(null);
        return;
      }

      setAppliedCoupon({
        code: result.couponCode,
        discount: result.discount,
        freeShipping: result.freeShipping,
        discountType: result.discountType,
      });
      setCouponError(null);
      toast.success(t("toast.couponApplied"));
    } catch {
      setCouponError(t("toast.couponValidateError"));
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError(null);
    setIsRecoveryContext(false);
    sessionStorage.removeItem("recoveryCoupon");
  };

  const getDiscountLabel = () => {
    if (!appliedCoupon) return "";
    switch (appliedCoupon.discountType) {
      case "PERCENTAGE":
        return t("discountLabel", { code: appliedCoupon.code });
      case "FIXED_AMOUNT":
        return t("discountLabel", { code: appliedCoupon.code });
      case "FREE_SHIPPING":
        return t("freeShippingApplied");
      default:
        return t("coupon.discount");
    }
  };

  const generateWhatsAppMessage = (data: CheckoutFormData) => {
    const itemsList = items
      .map(
        (item) =>
          `• ${item.name}${item.size ? ` (Size: ${item.size})` : ""} x${item.quantity} - ${formatPrice(item.price * item.quantity)}`
      )
      .join("\n");

    const discountLine = appliedCoupon && discountAmount > 0
      ? `Discount (${appliedCoupon.code}): -${formatPrice(discountAmount)}\n`
      : "";

    const freeShippingNote = appliedCoupon?.freeShipping && baseShipping > 0
      ? " (Free via coupon)"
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
${discountLine}Shipping: ${shippingFee === 0 ? "Free" + freeShippingNote : formatPrice(shippingFee)}
*Total: ${formatPrice(total)}*

${data.notes ? `*Notes:* ${data.notes}` : ""}`;

    return encodeURIComponent(message);
  };

  const onSubmit = async (data: CheckoutFormData) => {
    if (!paymentMethod) {
      toast.error(t("toast.selectPayment"));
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
            discountAmount: discountAmount > 0 ? discountAmount : 0,
            couponCode: appliedCoupon?.code || null,
            // Loyalty & Gift Card
            pointsToRedeem: pointsToRedeem > 0 ? pointsToRedeem : undefined,
            pointsDiscount: pointsDiscount > 0 ? pointsDiscount : undefined,
            giftCardCode: appliedGiftCard?.code || undefined,
            giftCardDiscount: giftCardDiscount > 0 ? giftCardDiscount : undefined,
            paymentMethod: "whatsapp",
            status: "pending",
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          const message = errData?.error || t("toast.error");
          toast.error(message);
          return;
        }

        // Open WhatsApp
        const message = generateWhatsAppMessage(data);
        const cleanNumber = whatsappNumber.replace(/[^0-9]/g, "");
        window.open(`https://wa.me/${cleanNumber}?text=${message}`, "_blank");

        // Clear recovery coupon from session storage
        sessionStorage.removeItem("recoveryCoupon");

        clearCart();
        setCompletedPaymentMethod("whatsapp");
        setOrderComplete(true);
      } else if (paymentMethod === "paymob") {
        // PayMob integration placeholder
        toast.error("PayMob integration coming soon");
      } else if (paymentMethod === "cod") {
        // Create order with Cash on Delivery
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
            discountAmount: discountAmount > 0 ? discountAmount : 0,
            couponCode: appliedCoupon?.code || null,
            pointsToRedeem: pointsToRedeem > 0 ? pointsToRedeem : undefined,
            pointsDiscount: pointsDiscount > 0 ? pointsDiscount : undefined,
            giftCardCode: appliedGiftCard?.code || undefined,
            giftCardDiscount: giftCardDiscount > 0 ? giftCardDiscount : undefined,
            paymentMethod: "cod",
            status: "pending",
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          const message = errData?.error || t("toast.error");
          toast.error(message);
          return;
        }

        sessionStorage.removeItem("recoveryCoupon");
        clearCart();
        setCompletedPaymentMethod("cod");
        setOrderComplete(true);
      }
    } catch {
      toast.error(t("toast.error"));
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
        <h2 className="font-heading text-2xl mb-2">{t("emptyBag")}</h2>
        <p className="text-gray-500 mb-8">
          {t("emptyBagDescription")}
        </p>
        <Button asChild>
          <Link href="/shop">{t("backToCart")}</Link>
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
        <h2 className="font-heading text-2xl mb-4">{t("success.title")}</h2>
        <p className="text-gray-600 mb-8">
          {completedPaymentMethod === "cod"
            ? t("success.codMessage")
            : t("success.whatsappMessage")}
        </p>
        <div className="space-y-3">
          {completedPaymentMethod === "whatsapp" && (
            <Button asChild fullWidth>
              <a
                href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                {t("success.contactWhatsApp")}
              </a>
            </Button>
          )}
          <Button variant="outline" asChild fullWidth>
            <Link href="/shop">{t("backToCart")}</Link>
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
          {t("backToCart")}
        </Link>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Contact Information */}
          <section>
            <h2 className="font-heading text-xl mb-6">{t("contactInfo")}</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <BoxedInput
                label={t("firstNameLabel")}
                placeholder={t("placeholders.firstName")}
                error={errors.firstName?.message}
                {...register("firstName")}
              />
              <BoxedInput
                label={t("lastNameLabel")}
                placeholder={t("placeholders.lastName")}
                error={errors.lastName?.message}
                {...register("lastName")}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <BoxedInput
                label={t("emailLabel")}
                type="email"
                placeholder={t("placeholders.email")}
                error={errors.email?.message}
                {...register("email")}
              />
              <BoxedInput
                label={t("phoneLabel")}
                type="tel"
                placeholder={t("placeholders.phone")}
                error={errors.phone?.message}
                {...register("phone")}
              />
            </div>
          </section>

          {/* Shipping Address */}
          <section>
            <h2 className="font-heading text-xl mb-6">{t("shippingAddress")}</h2>
            <div className="space-y-4">
              <BoxedInput
                label={t("addressLabel")}
                placeholder={t("placeholders.address")}
                error={errors.address?.message}
                {...register("address")}
              />
              <BoxedInput
                label={t("apartmentLabel")}
                placeholder={t("placeholders.apartment")}
                {...register("apartment")}
              />
              <div className="grid sm:grid-cols-2 gap-4">
                <BoxedInput
                  label={t("cityLabel")}
                  placeholder={t("placeholders.city")}
                  error={errors.city?.message}
                  {...register("city")}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t("governorateLabel")}
                  </label>
                  <Select
                    value={governorateValue}
                    onValueChange={(value) => setValue("governorate", value)}
                  >
                    <SelectTrigger error={errors.governorate?.message}>
                      <SelectValue placeholder={t("placeholders.governorate")} />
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
                label={t("postalCodeLabel")}
                placeholder={t("placeholders.postalCode")}
                {...register("postalCode")}
              />
            </div>
          </section>

          {/* Order Notes */}
          <section>
            <Textarea
              label={t("notes")}
              placeholder={t("placeholders.notes")}
              {...register("notes")}
            />
          </section>

          {/* Payment Method */}
          <section>
            <h2 className="font-heading text-xl mb-6">{t("paymentMethod")}</h2>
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
                      <span className="font-medium">{t("paymentOptions.whatsapp")}</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {t("paymentOptions.whatsappDesc")}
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
                      <span className="font-medium">{t("paymentOptions.paymob")}</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {t("paymentOptions.paymobDesc")}
                    </p>
                  </div>
                </label>
              )}

              {codEnabled && (
                <label
                  className={`flex items-start gap-4 p-4 border cursor-pointer transition-colors ${
                    paymentMethod === "cod"
                      ? "border-gold bg-champagne-light/50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Banknote className="w-5 h-5 text-amber-600" />
                      <span className="font-medium">{t("paymentOptions.cod")}</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {t("paymentOptions.codDesc")}
                    </p>
                  </div>
                </label>
              )}

              {!whatsappEnabled && !paymobEnabled && !codEnabled && (
                <p className="text-gray-500 italic">
                  {t("paymentOptions.noMethods")}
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
                {t("submitWhatsapp")}
              </>
            )}
            {paymentMethod === "paymob" && (
              <>
                <CreditCard className="w-4 h-4 mr-2" />
                {t("submitPaymob")}
              </>
            )}
            {paymentMethod === "cod" && (
              <>
                <Banknote className="w-4 h-4 mr-2" />
                {t("submitCod")}
              </>
            )}
            {!paymentMethod && t("selectPayment")}
          </Button>
        </form>
      </div>

      {/* Order Summary */}
      <div className="lg:col-span-2">
        <div className="bg-gray-50 p-6 lg:p-8 sticky top-32">
          <h2 className="font-heading text-xl mb-6">{t("orderSummary")}</h2>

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

          {/* Coupon Code Input */}
          <div className="border-t border-gray-200 pt-6 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Tag className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium">{t("coupon.title")}</span>
            </div>

            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-4 py-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-600" />
                    <code className="font-mono font-medium text-green-700">
                      {appliedCoupon.code}
                    </code>
                  </div>
                  <p className="text-xs text-green-600 mt-1">
                    {appliedCoupon.freeShipping
                      ? t("freeShippingApplied")
                      : `${formatPrice(appliedCoupon.discount)} off`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="p-1 text-gray-500 hover:text-gray-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => {
                    setCouponCode(e.target.value.toUpperCase());
                    setCouponError(null);
                  }}
                  placeholder={t("coupon.placeholder")}
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-gold/50"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={validateAndApplyCoupon}
                  disabled={isValidatingCoupon || !couponCode.trim()}
                >
                  {isValidatingCoupon ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    t("coupon.apply")
                  )}
                </Button>
              </div>
            )}

            {couponError && (
              <p className="text-xs text-red-500 mt-2">{couponError}</p>
            )}
          </div>

          {/* Loyalty Points Section */}
          {loyaltyEnabled && userData && loyaltyData && loyaltyData.balance >= loyaltyData.minRedemption && (
            <div className="border-t border-gray-200 pt-6 mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Award className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-medium">{t("loyalty.title")}</span>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-amber-700">{t("loyalty.available")}</span>
                  <span className="font-semibold text-amber-800">
                    {loyaltyData.balance.toLocaleString()}
                  </span>
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-gray-600">
                    {t("loyalty.toRedeem", { max: maxRedeemablePoints.toLocaleString() })}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="0"
                      max={maxRedeemablePoints}
                      step={loyaltyData.minRedemption}
                      value={pointsToRedeem}
                      onChange={(e) => {
                        const value = Math.min(
                          Math.max(0, parseInt(e.target.value) || 0),
                          maxRedeemablePoints
                        );
                        setPointsToRedeem(value);
                      }}
                      className="flex-1 px-3 py-2 border border-amber-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setPointsToRedeem(maxRedeemablePoints)}
                      className="text-amber-700 border-amber-300 hover:bg-amber-50"
                    >
                      {t("loyalty.max")}
                    </Button>
                  </div>
                </div>

                {pointsToRedeem > 0 && (
                  <div className="flex items-center justify-between text-sm pt-2 border-t border-amber-200">
                    <span className="text-amber-700">{t("loyalty.discount")}</span>
                    <span className="font-semibold text-green-600">
                      -{formatPrice(pointsDiscount)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Gift Card Section */}
          {giftCardsEnabled && (
            <div className="border-t border-gray-200 pt-6 mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Gift className="w-4 h-4 text-purple-500" />
                <span className="text-sm font-medium">{t("giftCard.title")}</span>
              </div>

              {appliedGiftCard ? (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-purple-600" />
                      <code className="font-mono font-medium text-purple-700">
                        {appliedGiftCard.code}
                      </code>
                    </div>
                    <button
                      type="button"
                      onClick={removeGiftCard}
                      className="p-1 text-gray-500 hover:text-gray-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-purple-700">{t("giftCard.cardBalance")}</span>
                    <span className="font-semibold text-purple-800">
                      {formatPrice(appliedGiftCard.balance)}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs text-gray-600">
                      {t("giftCard.amountToUse")}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={Math.min(appliedGiftCard.balance, totalBeforeGiftCard)}
                      step="0.01"
                      value={giftCardAmountToUse}
                      onChange={(e) => {
                        const value = Math.min(
                          Math.max(0, parseFloat(e.target.value) || 0),
                          Math.min(appliedGiftCard.balance, totalBeforeGiftCard)
                        );
                        setGiftCardAmountToUse(value);
                      }}
                      className="w-full px-3 py-2 border border-purple-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    />
                  </div>

                  {giftCardDiscount > 0 && (
                    <div className="flex items-center justify-between text-sm pt-2 border-t border-purple-200">
                      <span className="text-purple-700">{t("giftCard.discount")}</span>
                      <span className="font-semibold text-green-600">
                        -{formatPrice(giftCardDiscount)}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={giftCardCodeInput}
                    onChange={(e) => {
                      setGiftCardCodeInput(e.target.value.toUpperCase());
                      setGiftCardError(null);
                    }}
                    placeholder={t("giftCard.placeholder")}
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={validateGiftCard}
                    disabled={isValidatingGiftCard || !giftCardCodeInput.trim()}
                  >
                    {isValidatingGiftCard ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      t("giftCard.apply")
                    )}
                  </Button>
                </div>
              )}

              {giftCardError && (
                <p className="text-xs text-red-500 mt-2">{giftCardError}</p>
              )}
            </div>
          )}

          {/* Totals */}
          <div className="space-y-3 text-sm border-t border-gray-200 pt-6">
            <div className="flex justify-between">
              <span className="text-gray-600">{t("subtotal")}</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {appliedCoupon && discountAmount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>{getDiscountLabel()}</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}
            {pointsDiscount > 0 && (
              <div className="flex justify-between text-amber-600">
                <span className="flex items-center gap-1">
                  <Coins className="w-3 h-3" />
                  {t("pointsLabel", { count: pointsToRedeem.toLocaleString() })}
                </span>
                <span>-{formatPrice(pointsDiscount)}</span>
              </div>
            )}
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
            {shippingFee > 0 && !appliedCoupon?.freeShipping && (
              <p className="text-xs text-gray-500">
                {t("freeShippingOver", { amount: freeShippingThreshold.toLocaleString() })}
              </p>
            )}
            {appliedCoupon?.freeShipping && baseShipping > 0 && (
              <p className="text-xs text-green-600">
                {t("freeShippingCoupon", { amount: formatPrice(baseShipping) })}
              </p>
            )}
            {giftCardDiscount > 0 && (
              <div className="flex justify-between text-purple-600">
                <span className="flex items-center gap-1">
                  <Gift className="w-3 h-3" />
                  {t("giftCardLabel")}
                </span>
                <span>-{formatPrice(giftCardDiscount)}</span>
              </div>
            )}
          </div>

          <div className="border-t border-gray-200 mt-4 pt-4">
            <div className="flex justify-between text-lg font-medium">
              <span>{t("total")}</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="mt-8 pt-6 border-t border-gray-200 space-y-3">
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Truck className="w-4 h-4 text-gold" />
              <span>{t("freeShippingOver", { amount: freeShippingThreshold.toLocaleString() })}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Shield className="w-4 h-4 text-gold" />
              <span>{t("secureBadge")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
