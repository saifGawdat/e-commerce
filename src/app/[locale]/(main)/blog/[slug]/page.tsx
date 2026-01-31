import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import prisma from "@/lib/prisma";
import { BlogPostContent } from "./blog-post-content";

interface BlogPostPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

async function getPost(slug: string) {
  const now = new Date();

  const post = await prisma.blogPost.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
      OR: [{ publishedAt: { lte: now } }, { publishedAt: null }],
    },
    include: {
      category: {
        select: { id: true, name: true, nameAr: true, slug: true },
      },
      author: {
        select: { id: true, name: true, image: true },
      },
    },
  });

  return post;
}

async function getRelatedPosts(postId: string, categoryId: string | null) {
  const now = new Date();

  return prisma.blogPost.findMany({
    where: {
      status: "PUBLISHED",
      id: { not: postId },
      categoryId: categoryId,
      OR: [{ publishedAt: { lte: now } }, { publishedAt: null }],
    },
    select: {
      id: true,
      title: true,
      titleAr: true,
      slug: true,
      excerpt: true,
      excerptAr: true,
      featuredImage: true,
      publishedAt: true,
      category: {
        select: { name: true, nameAr: true, slug: true },
      },
    },
    orderBy: { publishedAt: "desc" },
    take: 3,
  });
}

async function getRecentPosts(postId: string) {
  const now = new Date();

  return prisma.blogPost.findMany({
    where: {
      status: "PUBLISHED",
      id: { not: postId },
      OR: [{ publishedAt: { lte: now } }, { publishedAt: null }],
    },
    select: {
      id: true,
      title: true,
      titleAr: true,
      slug: true,
      featuredImage: true,
      publishedAt: true,
    },
    orderBy: { publishedAt: "desc" },
    take: 5,
  });
}

async function getCategories() {
  return prisma.blogCategory.findMany({
    orderBy: { position: "asc" },
    include: {
      _count: {
        select: {
          posts: {
            where: { status: "PUBLISHED" },
          },
        },
      },
    },
  });
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug, locale } = await params;
  const post = await getPost(slug);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://femlura.com";

  if (!post) {
    return {
      title: "Post Not Found | Femlura",
    };
  }

  const title =
    locale === "ar"
      ? post.metaTitleAr || post.titleAr || post.title
      : post.metaTitle || post.title;
  const description =
    locale === "ar"
      ? post.metaDescriptionAr || post.excerptAr || post.excerpt || ""
      : post.metaDescription || post.excerpt || "";

  return {
    title: `${title} | Femlura Blog`,
    description,
    keywords: post.metaKeywords || undefined,
    alternates: {
      canonical: `${siteUrl}/blog/${post.slug}`,
    },
    openGraph: {
      type: "article",
      title: `${title} | Femlura`,
      description,
      url: `${siteUrl}/blog/${post.slug}`,
      siteName: "Femlura",
      images: post.ogImage || post.featuredImage
        ? [{ url: post.ogImage || post.featuredImage || "" }]
        : undefined,
      publishedTime: post.publishedAt?.toISOString(),
      authors: post.author?.name ? [post.author.name] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Femlura`,
      description,
      images: post.ogImage || post.featuredImage || undefined,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  // Increment view count
  await prisma.blogPost.update({
    where: { id: post.id },
    data: { viewCount: { increment: 1 } },
  });

  const [relatedPosts, recentPosts, categories] = await Promise.all([
    getRelatedPosts(post.id, post.categoryId),
    getRecentPosts(post.id),
    getCategories(),
  ]);

  return (
    <BlogPostContent
      post={{ ...post, viewCount: post.viewCount + 1 }}
      relatedPosts={relatedPosts}
      recentPosts={recentPosts}
      categories={categories.filter((c) => c._count.posts > 0)}
    />
  );
}
