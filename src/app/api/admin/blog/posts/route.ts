import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - List all blog posts with filters
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status");
    const categoryId = searchParams.get("categoryId");
    const featured = searchParams.get("featured");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    const where: Record<string, unknown> = {};

    if (status) {
      where.status = status;
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (featured === "true") {
      where.featured = true;
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { titleAr: { contains: search } },
        { content: { contains: search } },
      ];
    }

    const [posts, total] = await Promise.all([
      prisma.blogPost.findMany({
        where,
        include: {
          category: {
            select: { id: true, name: true, nameAr: true, slug: true },
          },
          author: {
            select: { id: true, name: true, email: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.blogPost.count({ where }),
    ]);

    // Get stats
    const [totalPosts, publishedPosts, draftPosts, scheduledPosts] =
      await Promise.all([
        prisma.blogPost.count(),
        prisma.blogPost.count({ where: { status: "PUBLISHED" } }),
        prisma.blogPost.count({ where: { status: "DRAFT" } }),
        prisma.blogPost.count({ where: { status: "SCHEDULED" } }),
      ]);

    return NextResponse.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
      stats: {
        total: totalPosts,
        published: publishedPosts,
        draft: draftPosts,
        scheduled: scheduledPosts,
      },
    });
  } catch (error) {
    console.error("Blog posts list error:", error);
    return NextResponse.json(
      { error: "Failed to fetch blog posts" },
      { status: 500 }
    );
  }
}

// POST - Create a new blog post
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const {
      title,
      titleAr,
      slug,
      excerpt,
      excerptAr,
      content,
      contentAr,
      featuredImage,
      categoryId,
      authorId,
      tags,
      tagsAr,
      status,
      publishedAt,
      featured,
      metaTitle,
      metaTitleAr,
      metaDescription,
      metaDescriptionAr,
      metaKeywords,
      ogImage,
    } = body;

    // Validate required fields
    if (!title || !slug || !content) {
      return NextResponse.json(
        { error: "Title, slug, and content are required" },
        { status: 400 }
      );
    }

    // Check if slug is unique
    const existingPost = await prisma.blogPost.findUnique({
      where: { slug },
    });

    if (existingPost) {
      return NextResponse.json(
        { error: "A post with this slug already exists" },
        { status: 400 }
      );
    }

    // Create post
    const post = await prisma.blogPost.create({
      data: {
        title,
        titleAr: titleAr || null,
        slug,
        excerpt: excerpt || null,
        excerptAr: excerptAr || null,
        content,
        contentAr: contentAr || null,
        featuredImage: featuredImage || null,
        categoryId: categoryId || null,
        authorId: authorId || null,
        tags: tags || null,
        tagsAr: tagsAr || null,
        status: status || "DRAFT",
        publishedAt: publishedAt ? new Date(publishedAt) : status === "PUBLISHED" ? new Date() : null,
        featured: featured || false,
        metaTitle: metaTitle || null,
        metaTitleAr: metaTitleAr || null,
        metaDescription: metaDescription || null,
        metaDescriptionAr: metaDescriptionAr || null,
        metaKeywords: metaKeywords || null,
        ogImage: ogImage || null,
      },
      include: {
        category: true,
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return NextResponse.json({ success: true, post });
  } catch (error) {
    console.error("Blog post creation error:", error);
    return NextResponse.json(
      { error: "Failed to create blog post" },
      { status: 500 }
    );
  }
}
