export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { format } from "date-fns";
import prisma from "@/lib/prisma";
import { PostForm } from "../post-form";

interface EditBlogPostPageProps {
  params: Promise<{ id: string }>;
}

async function getPost(id: string) {
  const post = await prisma.blogPost.findUnique({
    where: { id },
  });

  if (!post) return null;

  return {
    id: post.id,
    title: post.title,
    titleAr: post.titleAr || "",
    slug: post.slug,
    excerpt: post.excerpt || "",
    excerptAr: post.excerptAr || "",
    content: post.content,
    contentAr: post.contentAr || "",
    featuredImage: post.featuredImage || "",
    categoryId: post.categoryId || "",
    tags: post.tags || "",
    tagsAr: post.tagsAr || "",
    status: post.status as "DRAFT" | "PUBLISHED" | "SCHEDULED",
    publishedAt: post.publishedAt
      ? format(post.publishedAt, "yyyy-MM-dd'T'HH:mm")
      : "",
    featured: post.featured,
    metaTitle: post.metaTitle || "",
    metaTitleAr: post.metaTitleAr || "",
    metaDescription: post.metaDescription || "",
    metaDescriptionAr: post.metaDescriptionAr || "",
    metaKeywords: post.metaKeywords || "",
    ogImage: post.ogImage || "",
  };
}

async function getCategories() {
  return prisma.blogCategory.findMany({
    orderBy: { position: "asc" },
    select: { id: true, name: true },
  });
}

export default async function EditBlogPostPage({
  params,
}: EditBlogPostPageProps) {
  const { id } = await params;
  const [post, categories] = await Promise.all([
    getPost(id),
    getCategories(),
  ]);

  if (!post) {
    notFound();
  }

  return (
    <div>
      <h1 className="text-2xl font-heading mb-8">Edit Blog Post</h1>
      <PostForm initialData={post} categories={categories} />
    </div>
  );
}
