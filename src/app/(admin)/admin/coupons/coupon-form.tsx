"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { Save, ArrowLeft, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BoxedInput } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { generateCouponCode } from "@/lib/coupon-utils";
import type { DiscountType, CouponScope } from "@prisma/client";

const couponSchema = z.object({
  code: z.string().min(3, "Code must be at least 3 characters"),
  name: z.string().min(2, "Name is required"),
  description: z.string().optional(),
  discountType: z.enum(["PERCENTAGE", "FIXED_AMOUNT", "FREE_SHIPPING"]),
  discountValue: z.number().min(0),
  scope: z.enum(["ORDER", "PRODUCT", "CATEGORY", "COLLECTION"]),
  productIds: z.array(z.string()).optional(),
  categoryIds: z.array(z.string()).optional(),
  collectionIds: z.array(z.string()).optional(),
  maxUsageTotal: z.number().nullable().optional(),
  maxUsagePerUser: z.number().min(1),
  minOrderAmount: z.number().nullable().optional(),
  startDate: z.string(),
  endDate: z.string().nullable().optional(),
  isActive: z.boolean(),
  isRecoveryOnly: z.boolean(),
});

type CouponFormData = z.infer<typeof couponSchema>;

interface SelectOption {
  id: string;
  name: string;
}

interface CouponFormProps {
  initialData?: CouponFormData & { id: string };
  products: SelectOption[];
  categories: SelectOption[];
  collections: SelectOption[];
}

export const CouponForm: React.FC<CouponFormProps> = ({
  initialData,
  products,
  categories,
  collections,
}) => {
  const router = useRouter();
  const [isSaving, setIsSaving] = React.useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<CouponFormData>({
    resolver: zodResolver(couponSchema),
    defaultValues: initialData || {
      code: "",
      name: "",
      discountType: "PERCENTAGE",
      discountValue: 10,
      scope: "ORDER",
      productIds: [],
      categoryIds: [],
      collectionIds: [],
      maxUsageTotal: null,
      maxUsagePerUser: 1,
      minOrderAmount: null,
      startDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
      endDate: null,
      isActive: true,
      isRecoveryOnly: false,
    },
  });

  const discountType = watch("discountType");
  const scope = watch("scope");
  const productIds = watch("productIds") || [];
  const categoryIds = watch("categoryIds") || [];
  const collectionIds = watch("collectionIds") || [];

  const handleGenerateCode = () => {
    const code = generateCouponCode();
    setValue("code", code);
  };

  const toggleSelection = (
    field: "productIds" | "categoryIds" | "collectionIds",
    id: string,
    current: string[]
  ) => {
    if (current.includes(id)) {
      setValue(
        field,
        current.filter((i) => i !== id)
      );
    } else {
      setValue(field, [...current, id]);
    }
  };

  const onSubmit = async (data: CouponFormData) => {
    setIsSaving(true);

    try {
      const endpoint = initialData
        ? `/api/admin/coupons/${initialData.id}`
        : "/api/admin/coupons";

      const payload = {
        ...data,
        startDate: new Date(data.startDate).toISOString(),
        endDate: data.endDate ? new Date(data.endDate).toISOString() : null,
        maxUsageTotal: data.maxUsageTotal || null,
        minOrderAmount: data.minOrderAmount || null,
      };

      const response = await fetch(endpoint, {
        method: initialData ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to save coupon");
      }

      toast.success(
        initialData ? "Coupon updated successfully" : "Coupon created successfully"
      );
      router.push("/admin/coupons");
      router.refresh();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to save coupon";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Link
        href="/admin/coupons"
        className="inline-flex items-center text-sm text-gray-600 hover:text-black transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Coupons
      </Link>

      {/* Basic Information */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-medium border-b pb-2">Basic Information</h2>

        <div className="flex gap-4">
          <div className="flex-1">
            <BoxedInput
              label="Coupon Code *"
              placeholder="SUMMER20"
              error={errors.code?.message}
              {...register("code")}
            />
          </div>
          <div className="pt-7">
            <Button
              type="button"
              variant="outline"
              onClick={handleGenerateCode}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Generate
            </Button>
          </div>
        </div>

        <BoxedInput
          label="Coupon Name *"
          placeholder="Summer Sale 20% Off"
          error={errors.name?.message}
          {...register("name")}
        />

        <Textarea
          label="Description (optional)"
          placeholder="Get 20% off on all summer products..."
          {...register("description")}
        />
      </div>

      {/* Discount Settings */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-medium border-b pb-2">Discount Settings</h2>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Discount Type *
          </label>
          <div className="flex flex-wrap gap-3">
            {(["PERCENTAGE", "FIXED_AMOUNT", "FREE_SHIPPING"] as DiscountType[]).map(
              (type) => (
                <label
                  key={type}
                  className={`flex items-center gap-2 px-4 py-2 border rounded-lg cursor-pointer transition-colors ${
                    discountType === type
                      ? "border-gold bg-gold/10"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    value={type}
                    {...register("discountType")}
                    className="sr-only"
                  />
                  <span className="text-sm font-medium">
                    {type === "PERCENTAGE"
                      ? "Percentage"
                      : type === "FIXED_AMOUNT"
                        ? "Fixed Amount"
                        : "Free Shipping"}
                  </span>
                </label>
              )
            )}
          </div>
        </div>

        {discountType !== "FREE_SHIPPING" && (
          <BoxedInput
            label={
              discountType === "PERCENTAGE"
                ? "Discount Percentage *"
                : "Discount Amount (EGP) *"
            }
            type="number"
            min="0"
            step={discountType === "PERCENTAGE" ? "1" : "0.01"}
            max={discountType === "PERCENTAGE" ? "100" : undefined}
            placeholder={discountType === "PERCENTAGE" ? "10" : "50"}
            error={errors.discountValue?.message}
            {...register("discountValue", { valueAsNumber: true })}
          />
        )}
      </div>

      {/* Scope */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-medium border-b pb-2">Discount Scope</h2>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Apply discount to
          </label>
          <div className="flex flex-wrap gap-3">
            {(["ORDER", "PRODUCT", "CATEGORY", "COLLECTION"] as CouponScope[]).map(
              (s) => (
                <label
                  key={s}
                  className={`flex items-center gap-2 px-4 py-2 border rounded-lg cursor-pointer transition-colors ${
                    scope === s
                      ? "border-gold bg-gold/10"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    value={s}
                    {...register("scope")}
                    className="sr-only"
                  />
                  <span className="text-sm font-medium">
                    {s === "ORDER"
                      ? "Entire Order"
                      : s === "PRODUCT"
                        ? "Specific Products"
                        : s === "CATEGORY"
                          ? "Specific Categories"
                          : "Specific Collections"}
                  </span>
                </label>
              )
            )}
          </div>
        </div>

        {/* Target Selection */}
        {scope === "PRODUCT" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Products
            </label>
            <div className="border border-gray-200 rounded-lg max-h-48 overflow-y-auto">
              {products.length > 0 ? (
                products.map((product) => (
                  <label
                    key={product.id}
                    className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-0"
                  >
                    <input
                      type="checkbox"
                      checked={productIds.includes(product.id)}
                      onChange={() =>
                        toggleSelection("productIds", product.id, productIds)
                      }
                      className="rounded border-gray-300"
                    />
                    <span className="text-sm">{product.name}</span>
                  </label>
                ))
              ) : (
                <p className="text-sm text-gray-500 p-4">No products available</p>
              )}
            </div>
            {productIds.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {productIds.map((id) => {
                  const product = products.find((p) => p.id === id);
                  return (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1 bg-gray-100 px-2 py-1 rounded text-sm"
                    >
                      {product?.name}
                      <button
                        type="button"
                        onClick={() =>
                          toggleSelection("productIds", id, productIds)
                        }
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {scope === "CATEGORY" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Categories
            </label>
            <div className="border border-gray-200 rounded-lg max-h-48 overflow-y-auto">
              {categories.length > 0 ? (
                categories.map((category) => (
                  <label
                    key={category.id}
                    className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-0"
                  >
                    <input
                      type="checkbox"
                      checked={categoryIds.includes(category.id)}
                      onChange={() =>
                        toggleSelection("categoryIds", category.id, categoryIds)
                      }
                      className="rounded border-gray-300"
                    />
                    <span className="text-sm">{category.name}</span>
                  </label>
                ))
              ) : (
                <p className="text-sm text-gray-500 p-4">No categories available</p>
              )}
            </div>
          </div>
        )}

        {scope === "COLLECTION" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Collections
            </label>
            <div className="border border-gray-200 rounded-lg max-h-48 overflow-y-auto">
              {collections.length > 0 ? (
                collections.map((collection) => (
                  <label
                    key={collection.id}
                    className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-0"
                  >
                    <input
                      type="checkbox"
                      checked={collectionIds.includes(collection.id)}
                      onChange={() =>
                        toggleSelection(
                          "collectionIds",
                          collection.id,
                          collectionIds
                        )
                      }
                      className="rounded border-gray-300"
                    />
                    <span className="text-sm">{collection.name}</span>
                  </label>
                ))
              ) : (
                <p className="text-sm text-gray-500 p-4">
                  No collections available
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Restrictions */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-medium border-b pb-2">Restrictions</h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <BoxedInput
            label="Maximum Total Uses"
            type="number"
            min="0"
            placeholder="Unlimited"
            {...register("maxUsageTotal", {
              setValueAs: (v) => (v === "" ? null : parseInt(v)),
            })}
          />
          <BoxedInput
            label="Uses Per Customer"
            type="number"
            min="1"
            placeholder="1"
            {...register("maxUsagePerUser", { valueAsNumber: true })}
          />
        </div>

        <BoxedInput
          label="Minimum Order Amount (EGP)"
          type="number"
          min="0"
          step="0.01"
          placeholder="No minimum"
          {...register("minOrderAmount", {
            setValueAs: (v) => (v === "" ? null : parseFloat(v)),
          })}
        />
      </div>

      {/* Validity */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-medium border-b pb-2">Validity Period</h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <BoxedInput
            label="Start Date *"
            type="datetime-local"
            {...register("startDate")}
          />
          <BoxedInput
            label="End Date (optional)"
            type="datetime-local"
            {...register("endDate")}
          />
        </div>
      </div>

      {/* Status Flags */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-medium border-b pb-2">Status</h2>

        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <input
                  type="checkbox"
                  checked={field.value}
                  onChange={field.onChange}
                  className="rounded border-gray-300 w-5 h-5"
                />
              )}
            />
            <div>
              <span className="font-medium">Active</span>
              <p className="text-sm text-gray-500">
                Coupon can be used by customers
              </p>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <Controller
              name="isRecoveryOnly"
              control={control}
              render={({ field }) => (
                <input
                  type="checkbox"
                  checked={field.value}
                  onChange={field.onChange}
                  className="rounded border-gray-300 w-5 h-5"
                />
              )}
            />
            <div>
              <span className="font-medium">Recovery Only</span>
              <p className="text-sm text-gray-500">
                Only available through abandoned cart recovery links
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" asChild>
          <Link href="/admin/coupons">Cancel</Link>
        </Button>
        <Button type="submit" isLoading={isSaving}>
          <Save className="w-4 h-4 mr-2" />
          {initialData ? "Update Coupon" : "Create Coupon"}
        </Button>
      </div>
    </form>
  );
};
