import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import prisma from "@/lib/prisma";
import { getPageSeo } from "@/lib/get-page-seo";
import { BlogContent } from "./blog-content";

interface BlogPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; page?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo("blog");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://femlura.com";

  return {
    title: seo.metaTitle || "Blog | Femlura",
    description:
      seo.metaDescription ||
      "Discover jewelry trends, styling tips, and behind-the-scenes stories from Femlura.",
    keywords: seo.metaKeywords,
    alternates: {
      canonical: `${siteUrl}/blog`,
    },
    openGraph: {
      type: "website",
      title: `${seo.metaTitle || "Blog"} | Femlura`,
      description:
        seo.metaDescription ||
        "Discover jewelry trends, styling tips, and behind-the-scenes stories from Femlura.",
      url: `${siteUrl}/blog`,
      siteName: "Femlura",
      images: seo.ogImage ? [{ url: seo.ogImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${seo.metaTitle || "Blog"} | Femlura`,
      description:
        seo.metaDescription ||
        "Discover jewelry trends, styling tips, and behind-the-scenes stories from Femlura.",
    },
  };
}

async function getBlogData(categorySlug?: string, page = 1) {
  const limit = 12;
  const now = new Date();

  const where: Record<string, unknown> = {
    status: "PUBLISHED",
    OR: [{ publishedAt: { lte: now } }, { publishedAt: null }],
  };

  if (categorySlug) {
    const category = await prisma.blogCategory.findUnique({
      where: { slug: categorySlug },
      select: { id: true },
    });
    if (category) {
      where.categoryId = category.id;
    }
  }

  const [posts, total, categories] = await Promise.all([
    prisma.blogPost.findMany({
      where,
      select: {
        id: true,
        title: true,
        titleAr: true,
        slug: true,
        excerpt: true,
        excerptAr: true,
        featuredImage: true,
        tags: true,
        tagsAr: true,
        publishedAt: true,
        featured: true,
        viewCount: true,
        category: {
          select: { id: true, name: true, nameAr: true, slug: true },
        },
        author: {
          select: { id: true, name: true, image: true },
        },
      },
      orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.blogPost.count({ where }),
    prisma.blogCategory.findMany({
      orderBy: { position: "asc" },
      include: {
        _count: {
          select: {
            posts: {
              where: {
                status: "PUBLISHED",
              },
            },
          },
        },
      },
    }),
  ]);

  return {
    posts,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
    categories: categories.filter((c) => c._count.posts > 0),
  };
}

export default async function BlogPage({ params, searchParams }: BlogPageProps) {
  const { locale } = await params;
  const { category, page } = await searchParams;
  setRequestLocale(locale);

  const pageNum = parseInt(page || "1");
  const data = await getBlogData(category, pageNum);

  return (
    <BlogContent
      posts={data.posts}
      pagination={data.pagination}
      categories={data.categories}
      currentCategory={category}
    />
  );
}
