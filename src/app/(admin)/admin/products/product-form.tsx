"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save, X, Plus, Image as ImageIcon, ArrowLeft, Search } from "lucide-react";
import Link from "next/link";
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

const productSchema = z.object({
  name: z.string().min(2, "Name is required"),
  nameAr: z.string().optional(),
  slug: z.string().min(2, "Slug is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  descriptionAr: z.string().optional(),
  price: z.number().min(0.01, "Price is required"),
  comparePrice: z.number().optional(),
  sku: z.string().optional(),
  material: z.string().optional(),
  materialAr: z.string().optional(),
  weight: z.string().optional(),
  dimensions: z.string().optional(),
  inStock: z.boolean(),
  stockQuantity: z.number().min(0),
  featured: z.boolean(),
  isNew: z.boolean(),
  categoryId: z.string().min(1, "Category is required"),
  // SEO
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  metaKeywords: z.string().optional(),
});

type ProductFormData = z.infer<typeof productSchema>;

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Collection {
  id: string;
  name: string;
  slug: string;
}

interface ProductImage {
  id?: string;
  url: string;
  alt?: string;
}

interface ProductFormProps {
  categories: Category[];
  collections: Collection[];
  initialData?: ProductFormData & {
    id: string;
    images: ProductImage[];
    collectionIds: string[];
  };
}

export const ProductForm: React.FC<ProductFormProps> = ({
  categories,
  collections,
  initialData,
}) => {
  const router = useRouter();
  const [isSaving, setIsSaving] = React.useState(false);
  const [images, setImages] = React.useState<ProductImage[]>(
    initialData?.images || []
  );
  const [newImageUrl, setNewImageUrl] = React.useState("");
  const [selectedCollections, setSelectedCollections] = React.useState<string[]>(
    initialData?.collectionIds || []
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: initialData || {
      name: "",
      slug: "",
      description: "",
      price: 0,
      inStock: true,
      stockQuantity: 0,
      featured: false,
      isNew: false,
      categoryId: "",
    },
  });

  const categoryValue = watch("categoryId");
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

  const addImage = () => {
    if (newImageUrl.trim()) {
      setImages([...images, { url: newImageUrl.trim() }]);
      setNewImageUrl("");
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: ProductFormData) => {
    if (images.length === 0) {
      toast.error("Please add at least one image");
      return;
    }

    setIsSaving(true);

    try {
      const endpoint = initialData
        ? `/api/admin/products/${initialData.id}`
        : "/api/admin/products";

      const response = await fetch(endpoint, {
        method: initialData ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, images, collectionIds: selectedCollections }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to save product");
      }

      toast.success(
        initialData ? "Product updated successfully" : "Product created successfully"
      );
      router.push("/admin/products");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || "Failed to save product");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <Link
        href="/admin/products"
        className="inline-flex items-center text-sm text-gray-600 hover:text-black transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Products
      </Link>

      {/* Basic Info */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-medium mb-6">Basic Information</h2>
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <BoxedInput
              label="Product Name *"
              placeholder="Golden Lotus Necklace"
              error={errors.name?.message}
              {...register("name")}
            />
            <BoxedInput
              label="Name (Arabic)"
              placeholder="اسم المنتج"
              dir="rtl"
              {...register("nameAr")}
            />
          </div>
          <BoxedInput
            label="Slug *"
            placeholder="golden-lotus-necklace"
            error={errors.slug?.message}
            {...register("slug")}
          />
          <Textarea
            label="Description *"
            placeholder="A stunning piece crafted with..."
            error={errors.description?.message}
            {...register("description")}
          />
          <Textarea
            label="Description (Arabic)"
            placeholder="وصف المنتج بالعربية"
            dir="rtl"
            {...register("descriptionAr")}
          />
        </div>
      </section>

      {/* Category */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-medium mb-6">Category</h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category *
          </label>
          <Select
            value={categoryValue}
            onValueChange={(value) => setValue("categoryId", value)}
          >
            <SelectTrigger error={errors.categoryId?.message}>
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.categoryId && (
            <p className="mt-1.5 text-sm text-red-500">
              {errors.categoryId.message}
            </p>
          )}
        </div>
      </section>

      {/* Collections */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-medium mb-2">Collections</h2>
        <p className="text-sm text-gray-500 mb-4">
          Add this product to one or more collections for better organization and marketing.
        </p>
        {collections.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {collections.map((collection) => (
              <label
                key={collection.id}
                className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                  selectedCollections.includes(collection.id)
                    ? "border-gold bg-gold/5"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedCollections.includes(collection.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedCollections([...selectedCollections, collection.id]);
                    } else {
                      setSelectedCollections(
                        selectedCollections.filter((id) => id !== collection.id)
                      );
                    }
                  }}
                  className="w-4 h-4 border-gray-300 text-gold rounded focus:ring-gold"
                />
                <span className="text-sm font-medium">{collection.name}</span>
              </label>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">
            No collections available.{" "}
            <Link href="/admin/collections/new" className="text-gold hover:underline">
              Create one
            </Link>
          </p>
        )}
      </section>

      {/* Pricing */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-medium mb-6">Pricing</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <BoxedInput
            label="Price (E£) *"
            type="number"
            step="0.01"
            placeholder="2500"
            error={errors.price?.message}
            {...register("price", { valueAsNumber: true })}
          />
          <BoxedInput
            label="Compare Price (E£)"
            type="number"
            step="0.01"
            placeholder="3000"
            {...register("comparePrice", { valueAsNumber: true })}
          />
          <BoxedInput
            label="SKU"
            placeholder="FML-001"
            {...register("sku")}
          />
        </div>
      </section>

      {/* Inventory */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-medium mb-6">Inventory</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <BoxedInput
            label="Stock Quantity"
            type="number"
            placeholder="10"
            {...register("stockQuantity", { valueAsNumber: true })}
          />
          <div className="flex items-center gap-6 pt-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                {...register("inStock")}
                className="w-4 h-4 border-gray-300 text-gold rounded focus:ring-gold"
              />
              <span className="text-sm">In Stock</span>
            </label>
          </div>
        </div>
      </section>

      {/* Details */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-medium mb-6">Product Details</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <BoxedInput
            label="Material"
            placeholder="18K Gold"
            {...register("material")}
          />
          <BoxedInput
            label="Material (Arabic)"
            placeholder="ذهب عيار 18"
            dir="rtl"
            {...register("materialAr")}
          />
          <BoxedInput
            label="Weight"
            placeholder="12g"
            {...register("weight")}
          />
          <BoxedInput
            label="Dimensions"
            placeholder="45cm chain length"
            {...register("dimensions")}
          />
        </div>
      </section>

      {/* Flags */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-medium mb-6">Visibility</h2>
        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              {...register("featured")}
              className="w-4 h-4 border-gray-300 text-gold rounded focus:ring-gold"
            />
            <span className="text-sm">Featured Product</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              {...register("isNew")}
              className="w-4 h-4 border-gray-300 text-gold rounded focus:ring-gold"
            />
            <span className="text-sm">New Arrival</span>
          </label>
        </div>
      </section>

      {/* SEO */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-6">
          <Search className="w-5 h-5 text-gold" />
          <h2 className="text-lg font-medium">SEO Settings</h2>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Leave empty to auto-generate from product name and description.
        </p>
        <div className="space-y-4">
          <BoxedInput
            label="Meta Title"
            placeholder="Custom title for search engines"
            {...register("metaTitle")}
          />
          <Textarea
            label="Meta Description"
            placeholder="Custom description for search results (150-160 characters recommended)"
            {...register("metaDescription")}
          />
          <BoxedInput
            label="Keywords"
            placeholder="Comma-separated keywords (e.g., gold necklace, luxury jewelry)"
            {...register("metaKeywords")}
          />
        </div>
      </section>

      {/* Images */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-medium mb-6">Images</h2>
        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              placeholder="https://... (image URL)"
              className="flex-1 border border-gray-200 px-4 py-2 text-sm focus:border-gold focus:outline-none"
            />
            <Button type="button" variant="outline" onClick={addImage}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          {images.length > 0 ? (
            <div className="grid grid-cols-4 gap-4">
              {images.map((image, index) => (
                <div key={index} className="relative group">
                  <div className="aspect-square bg-gray-100 relative">
                    <img
                      src={image.url}
                      alt={image.alt || `Product image ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  {index === 0 && (
                    <span className="absolute bottom-2 left-2 text-xs bg-black text-white px-2 py-0.5">
                      Main
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-12 text-center">
              <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">No images added yet</p>
              <p className="text-sm text-gray-400">
                Add image URLs above to display product images
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Submit */}
      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" asChild>
          <Link href="/admin/products">Cancel</Link>
        </Button>
        <Button type="submit" isLoading={isSaving}>
          <Save className="w-4 h-4 mr-2" />
          {initialData ? "Update Product" : "Create Product"}
        </Button>
      </div>
    </form>
  );
};
