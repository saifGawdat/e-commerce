"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save, ArrowLeft, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BoxedInput } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const collectionSchema = z.object({
  name: z.string().min(2, "Name is required"),
  nameAr: z.string().optional(),
  slug: z.string().min(2, "Slug is required"),
  description: z.string().optional(),
  descriptionAr: z.string().optional(),
  image: z.string().optional(),
  featured: z.boolean(),
  // SEO fields
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  metaKeywords: z.string().optional(),
});

type CollectionFormData = z.infer<typeof collectionSchema>;

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  images: { url: string }[];
  category?: { name: string } | null;
}

interface CollectionFormProps {
  products: Product[];
  initialData?: CollectionFormData & { id: string; productIds: string[] };
}

export const CollectionForm: React.FC<CollectionFormProps> = ({ products, initialData }) => {
  const router = useRouter();
  const [isSaving, setIsSaving] = React.useState(false);
  const [selectedProducts, setSelectedProducts] = React.useState<string[]>(
    initialData?.productIds || []
  );
  const [productSearch, setProductSearch] = React.useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CollectionFormData>({
    resolver: zodResolver(collectionSchema),
    defaultValues: initialData || {
      name: "",
      slug: "",
      featured: false,
    },
  });

  const nameValue = watch("name");

  // Auto-generate slug from name
  React.useEffect(() => {
    if (!initialData && nameValue) {
      const slug = nameValue
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      setValue("slug", slug);
    }
  }, [nameValue, initialData, setValue]);

  const onSubmit = async (data: CollectionFormData) => {
    setIsSaving(true);

    try {
      const endpoint = initialData
        ? `/api/admin/collections/${initialData.id}`
        : "/api/admin/collections";

      const response = await fetch(endpoint, {
        method: initialData ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, productIds: selectedProducts }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to save collection");
      }

      toast.success(
        initialData ? "Collection updated successfully" : "Collection created successfully"
      );
      router.push("/admin/collections");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || "Failed to save collection");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Link
        href="/admin/collections"
        className="inline-flex items-center text-sm text-gray-600 hover:text-black transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Collections
      </Link>

      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <BoxedInput
            label="Collection Name *"
            placeholder="Signature Collection"
            error={errors.name?.message}
            {...register("name")}
          />
          <BoxedInput
            label="Name (Arabic)"
            placeholder="المجموعة المميزة"
            dir="rtl"
            {...register("nameAr")}
          />
        </div>

        <BoxedInput
          label="Slug *"
          placeholder="signature-collection"
          error={errors.slug?.message}
          {...register("slug")}
        />

        <Textarea
          label="Description"
          placeholder="Our iconic pieces that define luxury and elegance..."
          {...register("description")}
        />

        <Textarea
          label="Description (Arabic)"
          placeholder="قطعنا الأيقونية التي تحدد الفخامة والأناقة..."
          dir="rtl"
          {...register("descriptionAr")}
        />

        <BoxedInput
          label="Image URL"
          placeholder="https://..."
          {...register("image")}
        />

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            {...register("featured")}
            className="w-4 h-4 border-gray-300 text-gold rounded focus:ring-gold"
          />
          <span className="text-sm">Featured Collection (shows on homepage)</span>
        </label>
      </div>

      {/* Products Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-medium border-b pb-2">Products in Collection</h2>
        <p className="text-sm text-gray-500">
          Select which products should be included in this collection.
        </p>

        {/* Selected Products */}
        {selectedProducts.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">
              Selected ({selectedProducts.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {selectedProducts.map((productId) => {
                const product = products.find((p) => p.id === productId);
                if (!product) return null;
                return (
                  <div
                    key={productId}
                    className="flex items-center gap-2 bg-gold/10 border border-gold/30 rounded-full px-3 py-1"
                  >
                    <span className="text-sm">{product.name}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedProducts(selectedProducts.filter((id) => id !== productId))
                      }
                      className="text-gray-500 hover:text-red-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Search Products */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={productSearch}
            onChange={(e) => setProductSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-gold focus:outline-none"
          />
        </div>

        {/* Product List */}
        <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg divide-y">
          {products
            .filter(
              (product) =>
                product.name.toLowerCase().includes(productSearch.toLowerCase()) ||
                product.slug.toLowerCase().includes(productSearch.toLowerCase())
            )
            .map((product) => (
              <label
                key={product.id}
                className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-gray-50 transition-colors ${
                  selectedProducts.includes(product.id) ? "bg-gold/5" : ""
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedProducts.includes(product.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedProducts([...selectedProducts, product.id]);
                    } else {
                      setSelectedProducts(
                        selectedProducts.filter((id) => id !== product.id)
                      );
                    }
                  }}
                  className="w-4 h-4 border-gray-300 text-gold rounded focus:ring-gold"
                />
                {product.images[0] && (
                  <img
                    src={product.images[0].url}
                    alt={product.name}
                    className="w-10 h-10 object-cover rounded"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{product.name}</p>
                  <p className="text-xs text-gray-500">
                    {product.category?.name} • E£{product.price.toLocaleString()}
                  </p>
                </div>
              </label>
            ))}
          {products.filter(
            (product) =>
              product.name.toLowerCase().includes(productSearch.toLowerCase())
          ).length === 0 && (
            <p className="p-4 text-sm text-gray-500 text-center">No products found</p>
          )}
        </div>
      </div>

      {/* SEO Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-medium border-b pb-2">SEO Settings</h2>
        <p className="text-sm text-gray-500">
          Optimize how this collection appears in search engine results. Leave blank to use auto-generated defaults.
        </p>

        <BoxedInput
          label="Meta Title"
          placeholder="Signature Collection - Iconic Luxury Jewelry | Femlura"
          {...register("metaTitle")}
        />

        <Textarea
          label="Meta Description"
          placeholder="Discover our Signature Collection. Iconic pieces featuring 18K gold, diamonds, and exceptional craftsmanship..."
          rows={3}
          {...register("metaDescription")}
        />

        <BoxedInput
          label="Meta Keywords"
          placeholder="signature jewelry, luxury collection, iconic jewelry, premium jewelry"
          {...register("metaKeywords")}
        />
      </div>

      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" asChild>
          <Link href="/admin/collections">Cancel</Link>
        </Button>
        <Button type="submit" isLoading={isSaving}>
          <Save className="w-4 h-4 mr-2" />
          {initialData ? "Update Collection" : "Create Collection"}
        </Button>
      </div>
    </form>
  );
};
