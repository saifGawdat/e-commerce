"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BoxedInput } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const categorySchema = z.object({
  name: z.string().min(2, "Name is required"),
  nameAr: z.string().optional(),
  slug: z.string().min(2, "Slug is required"),
  description: z.string().optional(),
  image: z.string().optional(),
  position: z.number().min(0),
  // SEO fields
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  metaKeywords: z.string().optional(),
});

type CategoryFormData = z.infer<typeof categorySchema>;

interface CategoryFormProps {
  initialData?: CategoryFormData & { id: string };
}

export const CategoryForm: React.FC<CategoryFormProps> = ({ initialData }) => {
  const router = useRouter();
  const [isSaving, setIsSaving] = React.useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: initialData || {
      name: "",
      slug: "",
      position: 0,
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

  const onSubmit = async (data: CategoryFormData) => {
    setIsSaving(true);

    try {
      const endpoint = initialData
        ? `/api/admin/categories/${initialData.id}`
        : "/api/admin/categories";

      const response = await fetch(endpoint, {
        method: initialData ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to save category");
      }

      toast.success(
        initialData ? "Category updated successfully" : "Category created successfully"
      );
      router.push("/admin/categories");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || "Failed to save category");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Link
        href="/admin/categories"
        className="inline-flex items-center text-sm text-gray-600 hover:text-black transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Categories
      </Link>

      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <BoxedInput
            label="Category Name *"
            placeholder="Necklaces"
            error={errors.name?.message}
            {...register("name")}
          />
          <BoxedInput
            label="Name (Arabic)"
            placeholder="قلادات"
            dir="rtl"
            {...register("nameAr")}
          />
        </div>

        <BoxedInput
          label="Slug *"
          placeholder="necklaces"
          error={errors.slug?.message}
          {...register("slug")}
        />

        <Textarea
          label="Description"
          placeholder="Elegant necklaces crafted with the finest materials..."
          {...register("description")}
        />

        <BoxedInput
          label="Image URL"
          placeholder="https://..."
          {...register("image")}
        />

        <BoxedInput
          label="Position"
          type="number"
          placeholder="0"
          {...register("position", { valueAsNumber: true })}
        />
      </div>

      {/* SEO Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-medium border-b pb-2">SEO Settings</h2>
        <p className="text-sm text-gray-500">
          Optimize how this category appears in search engine results. Leave blank to use auto-generated defaults.
        </p>

        <BoxedInput
          label="Meta Title"
          placeholder="Luxury Gold & Diamond Necklaces | Femlura"
          {...register("metaTitle")}
        />

        <Textarea
          label="Meta Description"
          placeholder="Shop exquisite handcrafted necklaces at Femlura. Discover stunning gold pendants, diamond necklaces, and elegant chains..."
          rows={3}
          {...register("metaDescription")}
        />

        <BoxedInput
          label="Meta Keywords"
          placeholder="gold necklaces, diamond necklaces, luxury necklaces, pendant necklaces"
          {...register("metaKeywords")}
        />
      </div>

      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" asChild>
          <Link href="/admin/categories">Cancel</Link>
        </Button>
        <Button type="submit" isLoading={isSaving}>
          <Save className="w-4 h-4 mr-2" />
          {initialData ? "Update Category" : "Create Category"}
        </Button>
      </div>
    </form>
  );
};
