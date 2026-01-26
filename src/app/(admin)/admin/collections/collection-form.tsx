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

const collectionSchema = z.object({
  name: z.string().min(2, "Name is required"),
  nameAr: z.string().optional(),
  slug: z.string().min(2, "Slug is required"),
  description: z.string().optional(),
  descriptionAr: z.string().optional(),
  image: z.string().optional(),
  featured: z.boolean(),
});

type CollectionFormData = z.infer<typeof collectionSchema>;

interface CollectionFormProps {
  initialData?: CollectionFormData & { id: string };
}

export const CollectionForm: React.FC<CollectionFormProps> = ({ initialData }) => {
  const router = useRouter();
  const [isSaving, setIsSaving] = React.useState(false);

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
        body: JSON.stringify(data),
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
