"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save, MessageCircle, CreditCard, Truck, Store, Search, Share2, Star, Clock, Mail } from "lucide-react";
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
