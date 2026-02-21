import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - Get single blog post
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const post = await prisma.blogPost.findUnique({
      where: { id },
      include: {
        category: true,
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error("Blog post fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch blog post" },
      { status: 500 }
    );
  }
}

// PUT - Update blog post
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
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

    // Check if slug is unique (excluding current post)
    if (slug) {
      const existingPost = await prisma.blogPost.findFirst({
        where: {
          slug,
          NOT: { id },
        },
      });

      if (existingPost) {
        return NextResponse.json(
          { error: "A post with this slug already exists" },
          { status: 400 }
        );
      }
    }

    // Get current post to check status change
    const currentPost = await prisma.blogPost.findUnique({
      where: { id },
      select: { status: true, publishedAt: true },
    });

    if (!currentPost) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Build update data
    const updateData: Record<string, unknown> = {};
    if (title !== undefined) updateData.title = title;
    if (titleAr !== undefined) updateData.titleAr = titleAr || null;
    if (slug !== undefined) updateData.slug = slug;
    if (excerpt !== undefined) updateData.excerpt = excerpt || null;
    if (excerptAr !== undefined) updateData.excerptAr = excerptAr || null;
    if (content !== undefined) updateData.content = content;
    if (contentAr !== undefined) updateData.contentAr = contentAr || null;
    if (featuredImage !== undefined) updateData.featuredImage = featuredImage || null;
    if (categoryId !== undefined) updateData.categoryId = categoryId || null;
    if (authorId !== undefined) updateData.authorId = authorId || null;
    if (tags !== undefined) updateData.tags = tags || null;
    if (tagsAr !== undefined) updateData.tagsAr = tagsAr || null;
    if (featured !== undefined) updateData.featured = featured;
    if (metaTitle !== undefined) updateData.metaTitle = metaTitle || null;
    if (metaTitleAr !== undefined) updateData.metaTitleAr = metaTitleAr || null;
    if (metaDescription !== undefined) updateData.metaDescription = metaDescription || null;
    if (metaDescriptionAr !== undefined) updateData.metaDescriptionAr = metaDescriptionAr || null;
    if (metaKeywords !== undefined) updateData.metaKeywords = metaKeywords || null;
    if (ogImage !== undefined) updateData.ogImage = ogImage || null;

    // Handle status and publishedAt
    if (status !== undefined) {
      updateData.status = status;
      // Set publishedAt when publishing for the first time
      if (status === "PUBLISHED" && !currentPost.publishedAt) {
        updateData.publishedAt = publishedAt ? new Date(publishedAt) : new Date();
      } else if (publishedAt !== undefined) {
        updateData.publishedAt = publishedAt ? new Date(publishedAt) : null;
      }
    }

    const post = await prisma.blogPost.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return NextResponse.json({ success: true, post });
  } catch (error) {
    console.error("Blog post update error:", error);
    return NextResponse.json(
      { error: "Failed to update blog post" },
      { status: 500 }
    );
  }
}

// DELETE - Delete blog post
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    await prisma.blogPost.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Blog post delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete blog post" },
      { status: 500 }
    );
  }
}
