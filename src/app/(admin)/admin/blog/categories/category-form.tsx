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
  descriptionAr: z.string().optional(),
  image: z.string().optional(),
  position: z.number().min(0),
});

type CategoryFormData = z.infer<typeof categorySchema>;

interface CategoryFormProps {
  initialData?: CategoryFormData & { id: string };
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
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
      nameAr: "",
      slug: "",
      description: "",
      descriptionAr: "",
      image: "",
      position: 0,
    },
  });

  const name = watch("name");

  // Auto-generate slug from name
  React.useEffect(() => {
    if (!initialData && name) {
      setValue("slug", generateSlug(name));
    }
  }, [name, initialData, setValue]);

  const onSubmit = async (data: CategoryFormData) => {
    setIsSaving(true);

    try {
      const endpoint = initialData
        ? `/api/admin/blog/categories/${initialData.id}`
        : "/api/admin/blog/categories";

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
        initialData
          ? "Category updated successfully"
          : "Category created successfully"
      );
      router.push("/admin/blog/categories");
      router.refresh();
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to save category";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Link
        href="/admin/blog/categories"
        className="inline-flex items-center text-sm text-gray-600 hover:text-black transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Categories
      </Link>

      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-medium border-b pb-2">Category Details</h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <BoxedInput
            label="Name *"
            placeholder="Category name"
            error={errors.name?.message}
            {...register("name")}
          />
          <BoxedInput
            label="Name (Arabic)"
            placeholder="اسم الفئة"
            dir="rtl"
            {...register("nameAr")}
          />
        </div>

        <BoxedInput
          label="Slug *"
          placeholder="category-slug"
          error={errors.slug?.message}
          {...register("slug")}
        />

        <div className="grid sm:grid-cols-2 gap-4">
          <Textarea
            label="Description"
            placeholder="Category description..."
            rows={3}
            {...register("description")}
          />
          <Textarea
            label="Description (Arabic)"
            placeholder="وصف الفئة..."
            dir="rtl"
            rows={3}
            {...register("descriptionAr")}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <BoxedInput
            label="Image URL"
            placeholder="https://..."
            {...register("image")}
          />
          <BoxedInput
            label="Position"
            type="number"
            min="0"
            {...register("position", { valueAsNumber: true })}
          />
        </div>
      </div>

      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" asChild>
          <Link href="/admin/blog/categories">Cancel</Link>
        </Button>
        <Button type="submit" isLoading={isSaving}>
          <Save className="w-4 h-4 mr-2" />
          {initialData ? "Update Category" : "Create Category"}
        </Button>
      </div>
    </form>
  );
};
