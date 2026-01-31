import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET - Get published blog posts for frontend
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const categorySlug = searchParams.get("category");
    const tag = searchParams.get("tag");
    const featured = searchParams.get("featured");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");

    // Check if blog is enabled
    const settings = await prisma.settings.findFirst({
      select: { blogEnabled: true },
    });

    if (!settings?.blogEnabled) {
      return NextResponse.json({ posts: [], pagination: null, categories: [] });
    }

    const now = new Date();
    const where: Record<string, unknown> = {
      status: "PUBLISHED",
      OR: [
        { publishedAt: { lte: now } },
        { publishedAt: null },
      ],
    };

    // Filter by category
    if (categorySlug) {
      const category = await prisma.blogCategory.findUnique({
        where: { slug: categorySlug },
        select: { id: true },
      });
      if (category) {
        where.categoryId = category.id;
      }
    }

    // Filter by tag
    if (tag) {
      where.OR = [{ tags: { contains: tag } }, { tagsAr: { contains: tag } }];
    }

    // Filter featured
    if (featured === "true") {
      where.featured = true;
    }

    // Search
    if (search) {
      where.AND = [
        {
          OR: [
            { title: { contains: search } },
            { titleAr: { contains: search } },
            { excerpt: { contains: search } },
            { excerptAr: { contains: search } },
            { content: { contains: search } },
            { contentAr: { contains: search } },
          ],
        },
      ];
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

    return NextResponse.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
      categories: categories.filter((c) => c._count.posts > 0),
    });
  } catch (error) {
    console.error("Blog posts fetch error:", error);
    return NextResponse.json({ posts: [], pagination: null, categories: [] });
  }
}
