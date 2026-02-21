import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET - Get single blog post by slug
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // Check if blog is enabled
    const settings = await prisma.settings.findFirst({
      select: { blogEnabled: true },
    });

    if (!settings?.blogEnabled) {
      return NextResponse.json({ error: "Blog is disabled" }, { status: 404 });
    }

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

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Increment view count
    await prisma.blogPost.update({
      where: { id: post.id },
      data: { viewCount: { increment: 1 } },
    });

    // Get related posts (same category)
    const relatedPosts = await prisma.blogPost.findMany({
      where: {
        status: "PUBLISHED",
        id: { not: post.id },
        categoryId: post.categoryId,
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

    // Get recent posts for sidebar
    const recentPosts = await prisma.blogPost.findMany({
      where: {
        status: "PUBLISHED",
        id: { not: post.id },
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

    return NextResponse.json({
      post: { ...post, viewCount: post.viewCount + 1 },
      relatedPosts,
      recentPosts,
    });
  } catch (error) {
    console.error("Blog post fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch blog post" },
      { status: 500 }
    );
  }
}
