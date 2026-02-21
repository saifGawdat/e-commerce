import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - List all blog categories
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const withCount = searchParams.get("withCount") === "true";

    const categories = await prisma.blogCategory.findMany({
      orderBy: { position: "asc" },
      include: withCount
        ? {
            _count: {
              select: { posts: true },
            },
          }
        : undefined,
    });

    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Blog categories list error:", error);
    return NextResponse.json(
      { error: "Failed to fetch blog categories" },
      { status: 500 }
    );
  }
}

// POST - Create a new blog category
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const { name, nameAr, slug, description, descriptionAr, image, position } =
      body;

    // Validate required fields
    if (!name || !slug) {
      return NextResponse.json(
        { error: "Name and slug are required" },
        { status: 400 }
      );
    }

    // Check if slug is unique
    const existingCategory = await prisma.blogCategory.findUnique({
      where: { slug },
    });

    if (existingCategory) {
      return NextResponse.json(
        { error: "A category with this slug already exists" },
        { status: 400 }
      );
    }

    const category = await prisma.blogCategory.create({
      data: {
        name,
        nameAr: nameAr || null,
        slug,
        description: description || null,
        descriptionAr: descriptionAr || null,
        image: image || null,
        position: position ?? 0,
      },
    });

    return NextResponse.json({ success: true, category });
  } catch (error) {
    console.error("Blog category creation error:", error);
    return NextResponse.json(
      { error: "Failed to create blog category" },
      { status: 500 }
    );
  }
}
