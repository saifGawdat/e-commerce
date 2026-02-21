import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - List all flash sales with stats
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const active = searchParams.get("active");
    const search = searchParams.get("search");

    const where: Record<string, unknown> = {};

    if (active === "true") {
      where.isActive = true;
    } else if (active === "false") {
      where.isActive = false;
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { title: { contains: search } },
      ];
    }

    const flashSales = await prisma.flashSale.findMany({
      where,
      include: {
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                images: {
                  take: 1,
                  orderBy: { position: "asc" },
                },
              },
            },
          },
          orderBy: { position: "asc" },
        },
        _count: {
          select: {
            products: true,
          },
        },
      },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    });

    // Calculate stats
    const now = new Date();
    const totalFlashSales = await prisma.flashSale.count();
    const activeFlashSales = await prisma.flashSale.count({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
    });
    const scheduledFlashSales = await prisma.flashSale.count({
      where: {
        isActive: true,
        startDate: { gt: now },
      },
    });
    const expiredFlashSales = await prisma.flashSale.count({
      where: {
        endDate: { lt: now },
      },
    });

    const stats = {
      totalFlashSales,
      activeFlashSales,
      scheduledFlashSales,
      expiredFlashSales,
    };

    return NextResponse.json({ flashSales, stats });
  } catch (error) {
    console.error("Flash sales list error:", error);
    return NextResponse.json(
      { error: "Failed to fetch flash sales" },
      { status: 500 }
    );
  }
}

// POST - Create a new flash sale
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
      title,
      titleAr,
      description,
      descriptionAr,
      discountType,
      discountValue,
      startDate,
      endDate,
      isActive,
      priority,
      bannerImage,
      productIds,
    } = body;

    // Validate required fields
    if (!name || !title || !discountType || !discountValue || !startDate || !endDate) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end <= start) {
      return NextResponse.json(
        { error: "End date must be after start date" },
        { status: 400 }
      );
    }

    // Create flash sale with products
    const flashSale = await prisma.flashSale.create({
      data: {
        name,
        nameAr: nameAr || null,
        title,
        titleAr: titleAr || null,
        description: description || null,
        descriptionAr: descriptionAr || null,
        discountType,
        discountValue,
        startDate: start,
        endDate: end,
        isActive: isActive ?? true,
        priority: priority ?? 0,
        bannerImage: bannerImage || null,
        products:
          productIds?.length
            ? {
                create: productIds.map((productId: string, index: number) => ({
                  productId,
                  position: index,
                })),
              }
            : undefined,
      },
      include: {
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
          },
          orderBy: { position: "asc" },
        },
      },
    });

    return NextResponse.json({ success: true, flashSale });
  } catch (error) {
    console.error("Flash sale creation error:", error);
    return NextResponse.json(
      { error: "Failed to create flash sale" },
      { status: 500 }
    );
  }
}
