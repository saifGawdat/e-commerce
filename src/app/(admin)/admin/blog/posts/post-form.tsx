"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { Save, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BoxedInput } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const postSchema = z.object({
  title: z.string().min(2, "Title is required"),
  titleAr: z.string().optional(),
  slug: z.string().min(2, "Slug is required"),
  excerpt: z.string().optional(),
  excerptAr: z.string().optional(),
  content: z.string().min(10, "Content is required"),
  contentAr: z.string().optional(),
  featuredImage: z.string().optional(),
  categoryId: z.string().optional(),
  tags: z.string().optional(),
  tagsAr: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED"]),
  publishedAt: z.string().optional(),
  featured: z.boolean(),
  metaTitle: z.string().optional(),
  metaTitleAr: z.string().optional(),
  metaDescription: z.string().optional(),
  metaDescriptionAr: z.string().optional(),
  metaKeywords: z.string().optional(),
  ogImage: z.string().optional(),
});

type PostFormData = z.infer<typeof postSchema>;

interface Category {
  id: string;
  name: string;
}

interface PostFormProps {
  initialData?: PostFormData & { id: string };
  categories: Category[];
  authorId?: string;
}

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export const PostForm: React.FC<PostFormProps> = ({
  initialData,
  categories,
  authorId,
}) => {
  const router = useRouter();
  const [isSaving, setIsSaving] = React.useState(false);
  const [showArabic, setShowArabic] = React.useState(false);
  const [showSeo, setShowSeo] = React.useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<PostFormData>({
    resolver: zodResolver(postSchema),
    defaultValues: initialData || {
      title: "",
      titleAr: "",
      slug: "",
      excerpt: "",
      excerptAr: "",
      content: "",
      contentAr: "",
      featuredImage: "",
      categoryId: "",
      tags: "",
      tagsAr: "",
      status: "DRAFT",
      publishedAt: "",
      featured: false,
      metaTitle: "",
      metaTitleAr: "",
      metaDescription: "",
      metaDescriptionAr: "",
      metaKeywords: "",
      ogImage: "",
    },
  });

  const status = watch("status");
  const title = watch("title");

  // Auto-generate slug from title
  React.useEffect(() => {
    if (!initialData && title) {
      setValue("slug", generateSlug(title));
    }
  }, [title, initialData, setValue]);

  const onSubmit = async (data: PostFormData) => {
    setIsSaving(true);

    try {
      const endpoint = initialData
        ? `/api/admin/blog/posts/${initialData.id}`
        : "/api/admin/blog/posts";

      const payload = {
        ...data,
        authorId: authorId || null,
        publishedAt: data.publishedAt ? new Date(data.publishedAt).toISOString() : null,
        categoryId: data.categoryId || null,
      };

      const response = await fetch(endpoint, {
        method: initialData ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to save post");
      }

      toast.success(
        initialData ? "Post updated successfully" : "Post created successfully"
      );
      router.push("/admin/blog/posts");
      router.refresh();
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to save post";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/blog/posts"
          className="inline-flex items-center text-sm text-gray-600 hover:text-black transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Posts
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowArabic(!showArabic)}
            className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
              showArabic
                ? "bg-gold text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            AR
          </button>
          <button
            type="button"
            onClick={() => setShowSeo(!showSeo)}
            className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
              showSeo
                ? "bg-gold text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            SEO
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
            <h2 className="text-lg font-medium border-b pb-2">Post Content</h2>

            <BoxedInput
              label="Title *"
              placeholder="Enter post title"
              error={errors.title?.message}
              {...register("title")}
            />

            {showArabic && (
              <BoxedInput
                label="Title (Arabic)"
                placeholder="أدخل عنوان المقال"
                dir="rtl"
                {...register("titleAr")}
              />
            )}

            <BoxedInput
              label="Slug *"
              placeholder="post-url-slug"
              error={errors.slug?.message}
              {...register("slug")}
            />

            <Textarea
              label="Excerpt"
              placeholder="Brief summary of the post..."
              rows={3}
              {...register("excerpt")}
            />

            {showArabic && (
              <Textarea
                label="Excerpt (Arabic)"
                placeholder="ملخص موجز للمقال..."
                dir="rtl"
                rows={3}
                {...register("excerptAr")}
              />
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content *
              </label>
              <textarea
                className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-gold focus:outline-none min-h-[300px] font-mono"
                placeholder="Write your post content here... (HTML supported)"
                {...register("content")}
              />
              {errors.content && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.content.message}
                </p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                You can use HTML tags for formatting (h2, h3, p, ul, ol, strong, em, a, img, etc.)
              </p>
            </div>

            {showArabic && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Content (Arabic)
                </label>
                <textarea
                  className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-gold focus:outline-none min-h-[300px] font-mono"
                  placeholder="اكتب محتوى المقال هنا..."
                  dir="rtl"
                  {...register("contentAr")}
                />
              </div>
            )}
          </div>

          {/* SEO Section */}
          {showSeo && (
            <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
              <h2 className="text-lg font-medium border-b pb-2">SEO Settings</h2>

              <BoxedInput
                label="Meta Title"
                placeholder="SEO title (60 chars recommended)"
                {...register("metaTitle")}
              />

              {showArabic && (
                <BoxedInput
                  label="Meta Title (Arabic)"
                  placeholder="عنوان SEO"
                  dir="rtl"
                  {...register("metaTitleAr")}
                />
              )}

              <Textarea
                label="Meta Description"
                placeholder="SEO description (160 chars recommended)"
                rows={3}
                {...register("metaDescription")}
              />

              {showArabic && (
                <Textarea
                  label="Meta Description (Arabic)"
                  placeholder="وصف SEO"
                  dir="rtl"
                  rows={3}
                  {...register("metaDescriptionAr")}
                />
              )}

              <BoxedInput
                label="Meta Keywords"
                placeholder="keyword1, keyword2, keyword3"
                {...register("metaKeywords")}
              />

              <BoxedInput
                label="OG Image URL"
                placeholder="https://..."
                {...register("ogImage")}
              />
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Publish Settings */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
            <h2 className="text-lg font-medium border-b pb-2">Publish</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-gold focus:outline-none rounded"
                {...register("status")}
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="SCHEDULED">Scheduled</option>
              </select>
            </div>

            {status === "SCHEDULED" && (
              <BoxedInput
                label="Publish Date"
                type="datetime-local"
                {...register("publishedAt")}
              />
            )}

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <span className="font-medium text-sm">Featured</span>
                <p className="text-xs text-gray-500">Show on homepage</p>
              </div>
              <Controller
                name="featured"
                control={control}
                render={({ field }) => (
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={field.value}
                      onChange={field.onChange}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gold"></div>
                  </label>
                )}
              />
            </div>
          </div>

          {/* Featured Image */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
            <h2 className="text-lg font-medium border-b pb-2">Featured Image</h2>

            <BoxedInput
              label="Image URL"
              placeholder="https://..."
              {...register("featuredImage")}
            />
          </div>

          {/* Category & Tags */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
            <h2 className="text-lg font-medium border-b pb-2">Organization</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                className="w-full border border-gray-200 px-4 py-3 text-sm focus:border-gold focus:outline-none rounded"
                {...register("categoryId")}
              >
                <option value="">No Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <BoxedInput
              label="Tags"
              placeholder="tag1, tag2, tag3"
              {...register("tags")}
            />

            {showArabic && (
              <BoxedInput
                label="Tags (Arabic)"
                placeholder="وسم1، وسم2، وسم3"
                dir="rtl"
                {...register("tagsAr")}
              />
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3">
            <Button type="submit" isLoading={isSaving} className="w-full">
              <Save className="w-4 h-4 mr-2" />
              {initialData ? "Update Post" : "Create Post"}
            </Button>
            <Button type="button" variant="outline" asChild className="w-full">
              <Link href="/admin/blog/posts">Cancel</Link>
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
};
