import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET all products with pagination and search (admin)
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { nameAr: { contains: search } },
      ];
    }

    const orderBy: any = {};
    if (sortBy === "name") {
      orderBy.name = sortOrder;
    } else if (sortBy === "price") {
      orderBy.price = sortOrder;
    } else if (sortBy === "stock") {
      orderBy.stockQuantity = sortOrder;
    } else {
      orderBy.createdAt = sortOrder;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          images: {
            take: 1,
            orderBy: { position: "asc" },
          },
          category: {
            select: { name: true },
          },
          _count: {
            select: { orderItems: true },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const {
      name,
      nameAr,
      slug,
      description,
      descriptionAr,
      price,
      comparePrice,
      sku,
      material,
      materialAr,
      weight,
      dimensions,
      inStock,
      stockQuantity,
      featured,
      isNew,
      categoryId,
      images,
      collectionIds,
      // SEO
      metaTitle,
      metaDescription,
      metaKeywords,
    } = body;

    // Check if slug is unique
    const existing = await prisma.product.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { error: "A product with this slug already exists" },
        { status: 400 }
      );
    }

    const product = await prisma.product.create({
      data: {
        name,
        nameAr,
        slug,
        description,
        descriptionAr,
        price,
        comparePrice: comparePrice || null,
        sku: sku || null,
        material,
        materialAr,
        weight,
        dimensions,
        inStock: inStock ?? true,
        stockQuantity: stockQuantity ?? 0,
        featured: featured ?? false,
        isNew: isNew ?? false,
        categoryId,
        // SEO
        metaTitle: metaTitle || null,
        metaDescription: metaDescription || null,
        metaKeywords: metaKeywords || null,
        images: {
          create: images?.map((img: { url: string; alt?: string }, index: number) => ({
            url: img.url,
            alt: img.alt,
            position: index,
          })) || [],
        },
        collections: {
          create: collectionIds?.map((collectionId: string) => ({
            collectionId,
          })) || [],
        },
      },
      include: {
        images: true,
        category: true,
        collections: true,
      },
    });

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("Product creation error:", error);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
