"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save, MessageCircle, CreditCard, Truck, Store, Search, Share2, Star, Clock, Mail, Zap, FileText, Award, Gift, Bell, Send, BarChart3, Sparkles, Users, Eye, ShoppingCart, Target, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BoxedInput } from "@/components/ui/input";
import { toast } from "sonner";

const settingsSchema = z.object({
  // Site Settings
  siteName: z.string().min(1, "Site name is required"),
  tagline: z.string().optional(),
  logoUrl: z.string().optional(),

  // SEO Settings
  siteDescription: z.string().optional(),
  siteKeywords: z.string().optional(),
  ogImage: z.string().optional(),
  twitterHandle: z.string().optional(),
  googleVerification: z.string().optional(),

  // Payment Settings
  whatsappEnabled: z.boolean(),
  whatsappNumber: z.string().optional(),
  paymobEnabled: z.boolean(),
  paymobApiKey: z.string().optional(),
  paymobIntegrationId: z.string().optional(),
  paymobIframeId: z.string().optional(),
  paymobHmacSecret: z.string().optional(),
  codEnabled: z.boolean(),

  // Shipping Settings
  shippingFee: z.number().min(0),
  freeShippingThreshold: z.number().min(0).nullable(),

  // Currency
  currency: z.string(),
  currencySymbol: z.string(),

  // Social Links
  instagramUrl: z.string().optional(),
  facebookUrl: z.string().optional(),
  tiktokUrl: z.string().optional(),
  pinterestUrl: z.string().optional(),

  // Contact
  contactEmail: z.string().email().optional().or(z.literal("")),
  contactPhone: z.string().optional(),
  address: z.string().optional(),

  // Feature Toggles
  reviewsEnabled: z.boolean(),
  recentlyViewedEnabled: z.boolean(),
  newsletterEnabled: z.boolean(),
  flashSalesEnabled: z.boolean(),
  blogEnabled: z.boolean(),

  // Loyalty Points
  loyaltyEnabled: z.boolean(),
  loyaltyPointsPerEgp: z.number().min(0),
  loyaltyRedemptionRate: z.number().min(0),
  loyaltyMinRedemption: z.number().min(0),
  loyaltyMaxRedemptionPct: z.number().min(0).max(100),

  // Gift Cards
  giftCardsEnabled: z.boolean(),
  giftCardMinAmount: z.number().min(0),
  giftCardMaxAmount: z.number().min(0),
  giftCardExpiryDays: z.number().min(0).nullable(),

  // Wishlist Reminders
  wishlistRemindersEnabled: z.boolean(),
  wishlistPriceDropThreshold: z.number().min(0).max(100),

  // Email Service
  emailServiceEnabled: z.boolean(),
  resendApiKey: z.string().optional(),
  emailFromAddress: z.string().optional(),
  emailFromName: z.string().optional(),

  // Analytics
  googleAnalyticsEnabled: z.boolean(),
  googleAnalyticsId: z.string().optional(),
  facebookPixelEnabled: z.boolean(),
  facebookPixelId: z.string().optional(),
  tiktokPixelEnabled: z.boolean(),
  tiktokPixelId: z.string().optional(),
  snapchatPixelEnabled: z.boolean(),
  snapchatPixelId: z.string().optional(),
  googleTagManagerEnabled: z.boolean(),
  googleTagManagerId: z.string().optional(),

  // Engagement Features
  socialProofEnabled: z.boolean(),
  socialProofDisplayDuration: z.number().min(1).max(30),
  socialProofIntervalMin: z.number().min(5).max(120),
  socialProofIntervalMax: z.number().min(10).max(300),
  exitIntentEnabled: z.boolean(),
  exitIntentDiscountType: z.string(),
  exitIntentDiscountValue: z.number().min(0),
  exitIntentCooldownHours: z.number().min(1).max(168),
  exitIntentHeadlineEn: z.string().optional(),
  exitIntentHeadlineAr: z.string().optional(),
  liveVisitorsEnabled: z.boolean(),
  liveVisitorsMinFake: z.number().min(0).max(50),
  liveVisitorsMaxFake: z.number().min(0).max(100),
  recommendationsEnabled: z.boolean(),
  recommendationsLimit: z.number().min(2).max(12),
  recommendationsType: z.string(),
  whatsappUpdatesEnabled: z.boolean(),
  whatsappUpdateOnConfirm: z.boolean(),
  whatsappUpdateOnShip: z.boolean(),
  whatsappUpdateOnDeliver: z.boolean(),
  spinWheelEnabled: z.boolean(),
  spinWheelTriggerDelay: z.number().min(0).max(120),
  spinWheelCooldownDays: z.number().min(1).max(30),
  spinWheelCaptureField: z.string(),
  stockAlertEnabled: z.boolean(),
  stockAlertThreshold: z.number().min(1).max(100),
  stockAlertShowExact: z.boolean(),
});

type SettingsFormData = z.infer<typeof settingsSchema>;

interface SettingsFormProps {
  initialSettings: SettingsFormData & { id: string };
}

export const SettingsForm: React.FC<SettingsFormProps> = ({
  initialSettings,
}) => {
  const [isSaving, setIsSaving] = React.useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: initialSettings,
  });

  const whatsappEnabled = watch("whatsappEnabled");
  const paymobEnabled = watch("paymobEnabled");
  const loyaltyEnabled = watch("loyaltyEnabled");
  const giftCardsEnabled = watch("giftCardsEnabled");
  const wishlistRemindersEnabled = watch("wishlistRemindersEnabled");
  const emailServiceEnabled = watch("emailServiceEnabled");
  const googleAnalyticsEnabled = watch("googleAnalyticsEnabled");
  const facebookPixelEnabled = watch("facebookPixelEnabled");
  const tiktokPixelEnabled = watch("tiktokPixelEnabled");
  const snapchatPixelEnabled = watch("snapchatPixelEnabled");
  const googleTagManagerEnabled = watch("googleTagManagerEnabled");

  // Engagement Features
  const socialProofEnabled = watch("socialProofEnabled");
  const exitIntentEnabled = watch("exitIntentEnabled");
  const liveVisitorsEnabled = watch("liveVisitorsEnabled");
  const recommendationsEnabled = watch("recommendationsEnabled");
  const whatsappUpdatesEnabled = watch("whatsappUpdatesEnabled");
  const spinWheelEnabled = watch("spinWheelEnabled");
  const stockAlertEnabled = watch("stockAlertEnabled");

  const onSubmit = async (data: SettingsFormData) => {
    setIsSaving(true);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: initialSettings.id, ...data }),
      });

      if (!response.ok) {
        throw new Error("Failed to save settings");
      }

      toast.success("Settings saved successfully");
    } catch (error) {
      toast.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Site Settings */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <Store className="w-5 h-5 text-gold" />
          <h2 className="text-lg font-medium">Site Settings</h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <BoxedInput
            label="Site Name"
            error={errors.siteName?.message}
            {...register("siteName")}
          />
          <BoxedInput
            label="Tagline"
            error={errors.tagline?.message}
            {...register("tagline")}
          />
        </div>
        <div className="mt-4">
          <BoxedInput
            label="Logo URL"
            placeholder="https://..."
            {...register("logoUrl")}
          />
        </div>
      </section>

      {/* SEO Settings */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <Search className="w-5 h-5 text-gold" />
          <div>
            <h2 className="text-lg font-medium">SEO Settings</h2>
            <p className="text-sm text-gray-500">Optimize your site for search engines</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Site Description
            </label>
            <textarea
              className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-gold focus:outline-none"
              rows={3}
              placeholder="Discover exquisite luxury jewelry at Femlura..."
              {...register("siteDescription")}
            />
            <p className="text-xs text-gray-500 mt-1">
              Appears in search results. Keep it between 150-160 characters.
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Keywords
            </label>
            <textarea
              className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-gold focus:outline-none"
              rows={2}
              placeholder="luxury jewelry, gold jewelry, diamond rings, Egyptian jewelry..."
              {...register("siteKeywords")}
            />
            <p className="text-xs text-gray-500 mt-1">
              Comma-separated keywords for search engines.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <BoxedInput
              label="OG Image URL"
              placeholder="/og-image.jpg or https://..."
              {...register("ogImage")}
            />
            <BoxedInput
              label="Twitter Handle"
              placeholder="@femlura"
              {...register("twitterHandle")}
            />
          </div>
          <BoxedInput
            label="Google Site Verification"
            placeholder="Google verification code"
            {...register("googleVerification")}
          />
        </div>
      </section>

      {/* WhatsApp Settings */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <MessageCircle className="w-5 h-5 text-green-600" />
            <h2 className="text-lg font-medium">WhatsApp Orders</h2>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={whatsappEnabled}
              onChange={(e) => setValue("whatsappEnabled", e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
          </label>
        </div>
        {whatsappEnabled && (
          <BoxedInput
            label="WhatsApp Number"
            placeholder="+20 xxx xxx xxxx"
            {...register("whatsappNumber")}
          />
        )}
        <p className="text-sm text-gray-500 mt-2">
          Allow customers to place orders via WhatsApp.
        </p>
      </section>

      {/* PayMob Settings */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <CreditCard className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-medium">PayMob Payment</h2>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={paymobEnabled}
              onChange={(e) => setValue("paymobEnabled", e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>
        {paymobEnabled && (
          <div className="grid sm:grid-cols-2 gap-4">
            <BoxedInput
              label="API Key"
              type="password"
              {...register("paymobApiKey")}
            />
            <BoxedInput
              label="Integration ID"
              {...register("paymobIntegrationId")}
            />
            <BoxedInput
              label="iFrame ID"
              {...register("paymobIframeId")}
            />
            <BoxedInput
              label="HMAC Secret"
              type="password"
              {...register("paymobHmacSecret")}
            />
          </div>
        )}
        <p className="text-sm text-gray-500 mt-2">
          Accept online payments via PayMob (cards, mobile wallets).
        </p>
      </section>

      {/* Cash on Delivery */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Truck className="w-5 h-5 text-amber-600" />
            <div>
              <h2 className="text-lg font-medium">Cash on Delivery</h2>
              <p className="text-sm text-gray-500">
                Allow customers to pay when they receive their order.
              </p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              {...register("codEnabled")}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
          </label>
        </div>
      </section>

      {/* Shipping Settings */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <Truck className="w-5 h-5 text-gold" />
          <h2 className="text-lg font-medium">Shipping</h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <BoxedInput
            label="Shipping Fee (E£)"
            type="number"
            {...register("shippingFee", { valueAsNumber: true })}
          />
          <BoxedInput
            label="Free Shipping Threshold (E£)"
            type="number"
            placeholder="0 for no free shipping"
            {...register("freeShippingThreshold", { valueAsNumber: true })}
          />
        </div>
      </section>

      {/* Currency Settings */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-medium mb-6">Currency</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <BoxedInput
            label="Currency Code"
            placeholder="EGP"
            {...register("currency")}
          />
          <BoxedInput
            label="Currency Symbol"
            placeholder="E£"
            {...register("currencySymbol")}
          />
        </div>
      </section>

      {/* Social Links */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <Share2 className="w-5 h-5 text-gold" />
          <h2 className="text-lg font-medium">Social Links</h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <BoxedInput
            label="Instagram URL"
            placeholder="https://instagram.com/..."
            {...register("instagramUrl")}
          />
          <BoxedInput
            label="Facebook URL"
            placeholder="https://facebook.com/..."
            {...register("facebookUrl")}
          />
          <BoxedInput
            label="TikTok URL"
            placeholder="https://tiktok.com/..."
            {...register("tiktokUrl")}
          />
          <BoxedInput
            label="Pinterest URL"
            placeholder="https://pinterest.com/..."
            {...register("pinterestUrl")}
          />
        </div>
      </section>

      {/* Contact Info */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-medium mb-6">Contact Information</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <BoxedInput
            label="Email"
            type="email"
            placeholder="hello@femlura.com"
            {...register("contactEmail")}
          />
          <BoxedInput
            label="Phone"
            placeholder="+20 xxx xxx xxxx"
            {...register("contactPhone")}
          />
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Address
          </label>
          <textarea
            className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-gold focus:outline-none"
            rows={3}
            placeholder="123 Luxury Avenue, Cairo, Egypt"
            {...register("address")}
          />
        </div>
      </section>

      {/* Email Service */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Send className="w-5 h-5 text-blue-600" />
            <div>
              <h2 className="text-lg font-medium">Email Service (Resend)</h2>
              <p className="text-sm text-gray-500">Configure email notifications</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={emailServiceEnabled}
              onChange={(e) => setValue("emailServiceEnabled", e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>
        {emailServiceEnabled && (
          <div className="grid sm:grid-cols-2 gap-4">
            <BoxedInput
              label="Resend API Key"
              type="password"
              placeholder="re_xxxxxxxxx"
              {...register("resendApiKey")}
            />
            <BoxedInput
              label="From Email Address"
              placeholder="noreply@femlura.com"
              {...register("emailFromAddress")}
            />
            <BoxedInput
              label="From Name"
              placeholder="Femlura"
              {...register("emailFromName")}
            />
          </div>
        )}
      </section>

      {/* Loyalty Points */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Award className="w-5 h-5 text-amber-600" />
            <div>
              <h2 className="text-lg font-medium">Loyalty Points</h2>
              <p className="text-sm text-gray-500">Reward customers for purchases</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={loyaltyEnabled}
              onChange={(e) => setValue("loyaltyEnabled", e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
          </label>
        </div>
        {loyaltyEnabled && (
          <div className="grid sm:grid-cols-2 gap-4">
            <BoxedInput
              label="Points per E£1 Spent"
              type="number"
              step="0.01"
              placeholder="0.1 (1 point per E£10)"
              {...register("loyaltyPointsPerEgp", { valueAsNumber: true })}
            />
            <BoxedInput
              label="Point Value (E£ per point)"
              type="number"
              step="0.01"
              placeholder="0.5 (2 points = E£1)"
              {...register("loyaltyRedemptionRate", { valueAsNumber: true })}
            />
            <BoxedInput
              label="Min Points to Redeem"
              type="number"
              placeholder="100"
              {...register("loyaltyMinRedemption", { valueAsNumber: true })}
            />
            <BoxedInput
              label="Max Order % Payable with Points"
              type="number"
              placeholder="50"
              {...register("loyaltyMaxRedemptionPct", { valueAsNumber: true })}
            />
          </div>
        )}
      </section>

      {/* Gift Cards */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Gift className="w-5 h-5 text-purple-600" />
            <div>
              <h2 className="text-lg font-medium">Gift Cards</h2>
              <p className="text-sm text-gray-500">Digital gift card system</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={giftCardsEnabled}
              onChange={(e) => setValue("giftCardsEnabled", e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
          </label>
        </div>
        {giftCardsEnabled && (
          <div className="grid sm:grid-cols-3 gap-4">
            <BoxedInput
              label="Min Amount (E£)"
              type="number"
              placeholder="50"
              {...register("giftCardMinAmount", { valueAsNumber: true })}
            />
            <BoxedInput
              label="Max Amount (E£)"
              type="number"
              placeholder="5000"
              {...register("giftCardMaxAmount", { valueAsNumber: true })}
            />
            <BoxedInput
              label="Expiry (Days, 0 = never)"
              type="number"
              placeholder="365"
              {...register("giftCardExpiryDays", { valueAsNumber: true })}
            />
          </div>
        )}
      </section>

      {/* Wishlist Reminders */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-green-600" />
            <div>
              <h2 className="text-lg font-medium">Wishlist Reminders</h2>
              <p className="text-sm text-gray-500">Notify users of price drops</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={wishlistRemindersEnabled}
              onChange={(e) => setValue("wishlistRemindersEnabled", e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
          </label>
        </div>
        {wishlistRemindersEnabled && (
          <BoxedInput
            label="Price Drop Threshold (%)"
            type="number"
            placeholder="10"
            {...register("wishlistPriceDropThreshold", { valueAsNumber: true })}
          />
        )}
        <p className="text-sm text-gray-500 mt-2">
          Requires Email Service to be enabled. Users will be notified when wishlist items drop by the specified percentage.
        </p>
      </section>

      {/* Analytics & Tracking */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <BarChart3 className="w-5 h-5 text-indigo-600" />
          <div>
            <h2 className="text-lg font-medium">Analytics & Tracking</h2>
            <p className="text-sm text-gray-500">Configure analytics pixels and tracking scripts</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Google Analytics */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.84 12.13l-2.28 7.49A3 3 0 0117.69 22H6.31a3 3 0 01-2.87-2.38l-2.28-7.49a3 3 0 01.87-2.87l7.08-6.18a3 3 0 013.88 0l7.08 6.18a3 3 0 01.87 2.87z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium">Google Analytics 4</h3>
                  <p className="text-sm text-gray-500">Track user behavior and conversions</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={googleAnalyticsEnabled}
                  onChange={(e) => setValue("googleAnalyticsEnabled", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
            {googleAnalyticsEnabled && (
              <BoxedInput
                label="Measurement ID"
                placeholder="G-XXXXXXXXXX"
                {...register("googleAnalyticsId")}
              />
            )}
          </div>

          {/* Facebook Pixel */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-700" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium">Facebook Pixel</h3>
                  <p className="text-sm text-gray-500">Track conversions from Facebook ads</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={facebookPixelEnabled}
                  onChange={(e) => setValue("facebookPixelEnabled", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-700"></div>
              </label>
            </div>
            {facebookPixelEnabled && (
              <BoxedInput
                label="Pixel ID"
                placeholder="123456789012345"
                {...register("facebookPixelId")}
              />
            )}
          </div>

          {/* TikTok Pixel */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium">TikTok Pixel</h3>
                  <p className="text-sm text-gray-500">Track conversions from TikTok ads</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={tiktokPixelEnabled}
                  onChange={(e) => setValue("tiktokPixelEnabled", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gray-900"></div>
              </label>
            </div>
            {tiktokPixelEnabled && (
              <BoxedInput
                label="Pixel ID"
                placeholder="XXXXXXXXXXXXXXXXX"
                {...register("tiktokPixelId")}
              />
            )}
          </div>

          {/* Snapchat Pixel */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301a.99.99 0 01.42-.091.99.99 0 01.45.105c.4.2.66.6.66 1.04 0 .4-.27.75-.65.95-.27.14-.54.24-.81.36l-.28.12a1.89 1.89 0 00-.59.36c-.18.18-.24.39-.24.6 0 .09.03.18.06.27.08.17.22.37.4.61.33.4.78.87 1.23 1.34a5.63 5.63 0 011.73 2.78c.03.1.04.2.04.3 0 .4-.22.72-.51.89-.54.3-1.3.39-2.04.39-.53 0-1.01-.03-1.37-.06-.18-.02-.34-.04-.51-.07v.01c-.19 1.09-1.12 1.91-2.22 1.91-.4 0-.78-.1-1.1-.3l-.01.01c-.32-.19-.69-.63-.69-.63-.25.07-.51.11-.78.13a9.6 9.6 0 01-.94.03c-.35 0-.67-.02-.97-.06-.26-.04-.5-.08-.77-.14 0 0-.34.42-.65.61-.31.18-.68.28-1.08.28-1.09 0-2.01-.81-2.21-1.87-.19.03-.39.07-.58.09-.34.06-.8.1-1.34.1-.73 0-1.48-.08-2.02-.38-.28-.16-.5-.48-.5-.87 0-.11.01-.21.04-.3.28-.95.89-1.72 1.73-2.8.44-.45.88-.92 1.21-1.32.18-.24.32-.44.4-.61.04-.09.06-.18.06-.27 0-.22-.06-.43-.24-.61-.2-.18-.46-.3-.9-.51l-.01-.01c-.33-.15-.6-.3-.87-.44-.4-.22-.7-.6-.7-1.02 0-.43.26-.82.66-1.02.15-.08.3-.12.46-.12.16 0 .3.04.42.09.33.12.64.22.96.26.2.02.38 0 .51-.12l-.01-.01a.72.72 0 00.18-.3l.01-.05c.02-.1.03-.21.04-.32.02-.16.02-.32.03-.48.04-.91.1-1.83.27-2.66.09-.42.22-.81.38-1.17C7.86 1.07 11.22.8 12.21.8l-.01-.01z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium">Snapchat Pixel</h3>
                  <p className="text-sm text-gray-500">Track conversions from Snapchat ads</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={snapchatPixelEnabled}
                  onChange={(e) => setValue("snapchatPixelEnabled", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-500"></div>
              </label>
            </div>
            {snapchatPixelEnabled && (
              <BoxedInput
                label="Pixel ID"
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                {...register("snapchatPixelId")}
              />
            )}
          </div>

          {/* Google Tag Manager */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0L1.75 6v12L12 24l10.25-6V6L12 0zm0 3.46l7.13 4.15v8.31L12 20.07l-7.13-4.15V7.61L12 3.46z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium">Google Tag Manager</h3>
                  <p className="text-sm text-gray-500">Manage all your tags in one place</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={googleTagManagerEnabled}
                  onChange={(e) => setValue("googleTagManagerEnabled", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
              </label>
            </div>
            {googleTagManagerEnabled && (
              <BoxedInput
                label="Container ID"
                placeholder="GTM-XXXXXXX"
                {...register("googleTagManagerId")}
              />
            )}
          </div>
        </div>
      </section>

      {/* Feature Toggles */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-medium mb-6">Feature Toggles</h2>
        <p className="text-sm text-gray-500 mb-6">
          Enable or disable specific features on your store.
        </p>
        <div className="space-y-4">
          {/* Product Reviews */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Star className="w-5 h-5 text-yellow-500" />
              <div>
                <h3 className="font-medium">Product Reviews</h3>
                <p className="text-sm text-gray-500">
                  Allow customers to leave reviews on products
                </p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                {...register("reviewsEnabled")}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gold"></div>
            </label>
          </div>

          {/* Recently Viewed */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-blue-500" />
              <div>
                <h3 className="font-medium">Recently Viewed</h3>
                <p className="text-sm text-gray-500">
                  Show recently viewed products on product pages
                </p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                {...register("recentlyViewedEnabled")}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gold"></div>
            </label>
          </div>

          {/* Newsletter */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-green-500" />
              <div>
                <h3 className="font-medium">Newsletter</h3>
                <p className="text-sm text-gray-500">
                  Show newsletter signup form in the footer
                </p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                {...register("newsletterEnabled")}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gold"></div>
            </label>
          </div>

          {/* Flash Sales */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Zap className="w-5 h-5 text-red-500" />
              <div>
                <h3 className="font-medium">Flash Sales</h3>
                <p className="text-sm text-gray-500">
                  Show flash sales section on homepage with countdown timer
                </p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                {...register("flashSalesEnabled")}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gold"></div>
            </label>
          </div>

          {/* Blog */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-purple-500" />
              <div>
                <h3 className="font-medium">Blog</h3>
                <p className="text-sm text-gray-500">
                  Enable blog section for articles and content marketing
                </p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                {...register("blogEnabled")}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gold"></div>
            </label>
          </div>
        </div>
      </section>

      {/* Engagement Features */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <Sparkles className="w-5 h-5 text-purple-600" />
          <div>
            <h2 className="text-lg font-medium">Engagement Features</h2>
            <p className="text-sm text-gray-500">Boost conversions with urgency and social proof</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* 1. Social Proof Popups */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-green-600" />
                <div>
                  <h3 className="font-medium">Social Proof Popups</h3>
                  <p className="text-sm text-gray-500">&quot;Sarah from Cairo just purchased...&quot; notifications</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={socialProofEnabled}
                  onChange={(e) => setValue("socialProofEnabled", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
              </label>
            </div>
            {socialProofEnabled && (
              <div className="grid sm:grid-cols-3 gap-4">
                <BoxedInput
                  label="Display Duration (sec)"
                  type="number"
                  min={1}
                  max={30}
                  {...register("socialProofDisplayDuration", { valueAsNumber: true })}
                />
                <BoxedInput
                  label="Min Interval (sec)"
                  type="number"
                  min={5}
                  max={120}
                  {...register("socialProofIntervalMin", { valueAsNumber: true })}
                />
                <BoxedInput
                  label="Max Interval (sec)"
                  type="number"
                  min={10}
                  max={300}
                  {...register("socialProofIntervalMax", { valueAsNumber: true })}
                />
              </div>
            )}
          </div>

          {/* 2. Exit Intent Popup */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Gift className="w-5 h-5 text-pink-600" />
                <div>
                  <h3 className="font-medium">Exit Intent Popup</h3>
                  <p className="text-sm text-gray-500">Discount offer when user tries to leave</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={exitIntentEnabled}
                  onChange={(e) => setValue("exitIntentEnabled", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-pink-600"></div>
              </label>
            </div>
            {exitIntentEnabled && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Discount Type</label>
                    <select
                      className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-gold focus:outline-none"
                      {...register("exitIntentDiscountType")}
                    >
                      <option value="PERCENTAGE">Percentage</option>
                      <option value="FIXED_AMOUNT">Fixed Amount</option>
                    </select>
                  </div>
                  <BoxedInput
                    label="Discount Value"
                    type="number"
                    min={0}
                    {...register("exitIntentDiscountValue", { valueAsNumber: true })}
                  />
                  <BoxedInput
                    label="Cooldown (hours)"
                    type="number"
                    min={1}
                    max={168}
                    {...register("exitIntentCooldownHours", { valueAsNumber: true })}
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <BoxedInput
                    label="Headline (English)"
                    placeholder="Wait! Don't leave empty-handed"
                    {...register("exitIntentHeadlineEn")}
                  />
                  <BoxedInput
                    label="Headline (Arabic)"
                    placeholder="انتظر! لا تغادر خالي اليدين"
                    {...register("exitIntentHeadlineAr")}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 3. Live Visitors Counter */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-blue-600" />
                <div>
                  <h3 className="font-medium">Live Visitors Counter</h3>
                  <p className="text-sm text-gray-500">&quot;12 people viewing this product&quot;</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={liveVisitorsEnabled}
                  onChange={(e) => setValue("liveVisitorsEnabled", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
            {liveVisitorsEnabled && (
              <div className="grid sm:grid-cols-2 gap-4">
                <BoxedInput
                  label="Min Boost"
                  type="number"
                  min={0}
                  max={50}
                  {...register("liveVisitorsMinFake", { valueAsNumber: true })}
                />
                <BoxedInput
                  label="Max Boost"
                  type="number"
                  min={0}
                  max={100}
                  {...register("liveVisitorsMaxFake", { valueAsNumber: true })}
                />
              </div>
            )}
          </div>

          {/* 4. Product Recommendations */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <ShoppingCart className="w-5 h-5 text-orange-600" />
                <div>
                  <h3 className="font-medium">Product Recommendations</h3>
                  <p className="text-sm text-gray-500">&quot;Customers who bought this also loved...&quot;</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={recommendationsEnabled}
                  onChange={(e) => setValue("recommendationsEnabled", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
              </label>
            </div>
            {recommendationsEnabled && (
              <div className="grid sm:grid-cols-2 gap-4">
                <BoxedInput
                  label="Products to Show"
                  type="number"
                  min={2}
                  max={12}
                  {...register("recommendationsLimit", { valueAsNumber: true })}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Recommendation Type</label>
                  <select
                    className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-gold focus:outline-none"
                    {...register("recommendationsType")}
                  >
                    <option value="purchase_history">Based on Purchase History</option>
                    <option value="category">Same Category</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* 5. WhatsApp Order Updates */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <MessageCircle className="w-5 h-5 text-green-500" />
                <div>
                  <h3 className="font-medium">WhatsApp Order Updates</h3>
                  <p className="text-sm text-gray-500">Automatic status notification links</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={whatsappUpdatesEnabled}
                  onChange={(e) => setValue("whatsappUpdatesEnabled", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
              </label>
            </div>
            {whatsappUpdatesEnabled && (
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    {...register("whatsappUpdateOnConfirm")}
                    className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                  />
                  <span className="text-sm">Order Confirmed</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    {...register("whatsappUpdateOnShip")}
                    className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                  />
                  <span className="text-sm">Order Shipped</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    {...register("whatsappUpdateOnDeliver")}
                    className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                  />
                  <span className="text-sm">Order Delivered</span>
                </label>
              </div>
            )}
          </div>

          {/* 6. Spin-to-Win Wheel */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Target className="w-5 h-5 text-purple-600" />
                <div>
                  <h3 className="font-medium">Spin-to-Win Wheel</h3>
                  <p className="text-sm text-gray-500">Gamified discount with email capture</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={spinWheelEnabled}
                  onChange={(e) => setValue("spinWheelEnabled", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
            {spinWheelEnabled && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <BoxedInput
                    label="Trigger Delay (sec)"
                    type="number"
                    min={0}
                    max={120}
                    {...register("spinWheelTriggerDelay", { valueAsNumber: true })}
                  />
                  <BoxedInput
                    label="Cooldown (days)"
                    type="number"
                    min={1}
                    max={30}
                    {...register("spinWheelCooldownDays", { valueAsNumber: true })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Capture Field</label>
                  <select
                    className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-gold focus:outline-none"
                    {...register("spinWheelCaptureField")}
                  >
                    <option value="email">Email Only</option>
                    <option value="phone">Phone Only</option>
                    <option value="both">Email & Phone</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">What information to collect before spinning</p>
                </div>
              </div>
            )}
          </div>

          {/* 7. Stock Countdown Alert */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Package className="w-5 h-5 text-red-600" />
                <div>
                  <h3 className="font-medium">Stock Countdown Alert</h3>
                  <p className="text-sm text-gray-500">&quot;Only 3 left in stock!&quot; urgency badge</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={stockAlertEnabled}
                  onChange={(e) => setValue("stockAlertEnabled", e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
              </label>
            </div>
            {stockAlertEnabled && (
              <div className="grid sm:grid-cols-2 gap-4">
                <BoxedInput
                  label="Stock Threshold"
                  type="number"
                  min={1}
                  max={100}
                  {...register("stockAlertThreshold", { valueAsNumber: true })}
                />
                <div className="flex items-center gap-3 pt-6">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      {...register("stockAlertShowExact")}
                      className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                    />
                    <span className="text-sm">Show exact quantity</span>
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Submit */}
      <div className="flex justify-end">
        <Button type="submit" isLoading={isSaving} size="lg">
          <Save className="w-4 h-4 mr-2" />
          Save Settings
        </Button>
      </div>
    </form>
  );
};
