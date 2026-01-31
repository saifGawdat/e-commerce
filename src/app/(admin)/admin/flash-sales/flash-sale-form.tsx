"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { Save, ArrowLeft, X, Search, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BoxedInput } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import type { DiscountType } from "@prisma/client";

const flashSaleSchema = z.object({
  name: z.string().min(2, "Name is required"),
  nameAr: z.string().optional(),
  title: z.string().min(2, "Title is required"),
  titleAr: z.string().optional(),
  description: z.string().optional(),
  descriptionAr: z.string().optional(),
  discountType: z.enum(["PERCENTAGE", "FIXED_AMOUNT"]),
  discountValue: z.number().min(0.01, "Discount value must be greater than 0"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  isActive: z.boolean(),
  priority: z.number().min(0),
  bannerImage: z.string().optional(),
  productIds: z.array(z.string()),
});

type FlashSaleFormData = z.infer<typeof flashSaleSchema>;

interface ProductOption {
  id: string;
  name: string;
  price: number;
  image?: string;
}

interface FlashSaleFormProps {
  initialData?: FlashSaleFormData & { id: string };
  products: ProductOption[];
}

export const FlashSaleForm: React.FC<FlashSaleFormProps> = ({
  initialData,
  products,
}) => {
  const router = useRouter();
  const [isSaving, setIsSaving] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<FlashSaleFormData>({
    resolver: zodResolver(flashSaleSchema),
    defaultValues: initialData || {
      name: "",
      nameAr: "",
      title: "",
      titleAr: "",
      description: "",
      descriptionAr: "",
      discountType: "PERCENTAGE",
      discountValue: 10,
      startDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
      endDate: format(new Date(Date.now() + 24 * 60 * 60 * 1000), "yyyy-MM-dd'T'HH:mm"),
      isActive: true,
      priority: 0,
      bannerImage: "",
      productIds: [],
    },
  });

  const discountType = watch("discountType");
  const productIds = watch("productIds") || [];

  const filteredProducts = React.useMemo(() => {
    if (!searchQuery) return products;
    const query = searchQuery.toLowerCase();
    return products.filter((p) => p.name.toLowerCase().includes(query));
  }, [products, searchQuery]);

  const selectedProducts = React.useMemo(() => {
    return productIds
      .map((id) => products.find((p) => p.id === id))
      .filter(Boolean) as ProductOption[];
  }, [productIds, products]);

  const toggleProduct = (productId: string) => {
    const current = productIds;
    if (current.includes(productId)) {
      setValue(
        "productIds",
        current.filter((id) => id !== productId)
      );
    } else {
      setValue("productIds", [...current, productId]);
    }
  };

  const removeProduct = (productId: string) => {
    setValue(
      "productIds",
      productIds.filter((id) => id !== productId)
    );
  };

  const onSubmit = async (data: FlashSaleFormData) => {
    setIsSaving(true);

    try {
      const endpoint = initialData
        ? `/api/admin/flash-sales/${initialData.id}`
        : "/api/admin/flash-sales";

      const payload = {
        ...data,
        startDate: new Date(data.startDate).toISOString(),
        endDate: new Date(data.endDate).toISOString(),
      };

      const response = await fetch(endpoint, {
        method: initialData ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to save flash sale");
      }

      toast.success(
        initialData
          ? "Flash sale updated successfully"
          : "Flash sale created successfully"
      );
      router.push("/admin/flash-sales");
      router.refresh();
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to save flash sale";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Link
        href="/admin/flash-sales"
        className="inline-flex items-center text-sm text-gray-600 hover:text-black transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Flash Sales
      </Link>

      {/* Basic Information */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-medium border-b pb-2">Basic Information</h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <BoxedInput
            label="Internal Name *"
            placeholder="Summer Flash Sale"
            error={errors.name?.message}
            {...register("name")}
          />
          <BoxedInput
            label="Internal Name (Arabic)"
            placeholder="تخفيضات الصيف"
            dir="rtl"
            {...register("nameAr")}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <BoxedInput
            label="Display Title *"
            placeholder="Flash Sale - Up to 50% Off!"
            error={errors.title?.message}
            {...register("title")}
          />
          <BoxedInput
            label="Display Title (Arabic)"
            placeholder="تخفيضات سريعة - خصم حتى 50%!"
            dir="rtl"
            {...register("titleAr")}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Textarea
            label="Description"
            placeholder="Don't miss out on these amazing deals..."
            {...register("description")}
          />
          <Textarea
            label="Description (Arabic)"
            placeholder="لا تفوت هذه العروض المذهلة..."
            dir="rtl"
            {...register("descriptionAr")}
          />
        </div>

        <BoxedInput
          label="Banner Image URL (optional)"
          placeholder="https://..."
          {...register("bannerImage")}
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
            {(["PERCENTAGE", "FIXED_AMOUNT"] as DiscountType[]).map((type) => (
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
                  {type === "PERCENTAGE" ? "Percentage" : "Fixed Amount"}
                </span>
              </label>
            ))}
          </div>
        </div>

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
          placeholder={discountType === "PERCENTAGE" ? "20" : "100"}
          error={errors.discountValue?.message}
          {...register("discountValue", { valueAsNumber: true })}
        />
      </div>

      {/* Validity Period */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-medium border-b pb-2">Validity Period</h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <BoxedInput
            label="Start Date *"
            type="datetime-local"
            error={errors.startDate?.message}
            {...register("startDate")}
          />
          <BoxedInput
            label="End Date *"
            type="datetime-local"
            error={errors.endDate?.message}
            {...register("endDate")}
          />
        </div>
      </div>

      {/* Product Selection */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-medium border-b pb-2">Products</h2>

        {/* Selected Products */}
        {selectedProducts.length > 0 && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Selected Products ({selectedProducts.length})
            </label>
            <div className="flex flex-wrap gap-2">
              {selectedProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-lg"
                >
                  {product.image && (
                    <div className="w-8 h-8 relative flex-shrink-0">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover rounded"
                      />
                    </div>
                  )}
                  <span className="text-sm">{product.name}</span>
                  <button
                    type="button"
                    onClick={() => removeProduct(product.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search Products */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-gold focus:outline-none"
          />
        </div>

        {/* Product List */}
        <div className="border border-gray-200 rounded-lg max-h-64 overflow-y-auto">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <label
                key={product.id}
                className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-0"
              >
                <input
                  type="checkbox"
                  checked={productIds.includes(product.id)}
                  onChange={() => toggleProduct(product.id)}
                  className="rounded border-gray-300"
                />
                {product.image && (
                  <div className="w-10 h-10 relative flex-shrink-0">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover rounded"
                    />
                  </div>
                )}
                {!product.image && (
                  <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center">
                    <Package className="w-4 h-4 text-gray-400" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{product.name}</p>
                  <p className="text-xs text-gray-500">
                    E£{product.price.toFixed(2)}
                  </p>
                </div>
              </label>
            ))
          ) : (
            <p className="text-sm text-gray-500 p-4 text-center">
              No products found
            </p>
          )}
        </div>
      </div>

      {/* Status & Priority */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-medium border-b pb-2">Status & Priority</h2>

        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <span className="font-medium">Active</span>
            <p className="text-sm text-gray-500">
              Flash sale is visible and running when within dates
            </p>
          </div>
          <Controller
            name="isActive"
            control={control}
            render={({ field }) => (
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={field.value}
                  onChange={field.onChange}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
              </label>
            )}
          />
        </div>

        <BoxedInput
          label="Priority"
          type="number"
          min="0"
          placeholder="0"
          {...register("priority", { valueAsNumber: true })}
        />
        <p className="text-xs text-gray-500">
          Higher priority flash sales are shown first when multiple are active.
        </p>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" asChild>
          <Link href="/admin/flash-sales">Cancel</Link>
        </Button>
        <Button type="submit" isLoading={isSaving}>
          <Save className="w-4 h-4 mr-2" />
          {initialData ? "Update Flash Sale" : "Create Flash Sale"}
        </Button>
      </div>
    </form>
  );
};
