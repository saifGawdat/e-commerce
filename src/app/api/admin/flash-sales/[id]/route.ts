import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - Get single flash sale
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

    const flashSale = await prisma.flashSale.findUnique({
      where: { id },
      include: {
        products: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                nameAr: true,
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
      },
    });

    if (!flashSale) {
      return NextResponse.json(
        { error: "Flash sale not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(flashSale);
  } catch (error) {
    console.error("Flash sale fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch flash sale" },
      { status: 500 }
    );
  }
}

// PUT - Update flash sale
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

    // Validate dates if provided
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (end <= start) {
        return NextResponse.json(
          { error: "End date must be after start date" },
          { status: 400 }
        );
      }
    }

    // Build update data
    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (nameAr !== undefined) updateData.nameAr = nameAr || null;
    if (title !== undefined) updateData.title = title;
    if (titleAr !== undefined) updateData.titleAr = titleAr || null;
    if (description !== undefined) updateData.description = description || null;
    if (descriptionAr !== undefined) updateData.descriptionAr = descriptionAr || null;
    if (discountType !== undefined) updateData.discountType = discountType;
    if (discountValue !== undefined) updateData.discountValue = discountValue;
    if (startDate !== undefined) updateData.startDate = new Date(startDate);
    if (endDate !== undefined) updateData.endDate = new Date(endDate);
    if (isActive !== undefined) updateData.isActive = isActive;
    if (priority !== undefined) updateData.priority = priority;
    if (bannerImage !== undefined) updateData.bannerImage = bannerImage || null;

    // Update flash sale
    const flashSale = await prisma.flashSale.update({
      where: { id },
      data: updateData,
    });

    // Update products if provided
    if (productIds !== undefined) {
      // Delete existing product relations
      await prisma.flashSaleProduct.deleteMany({
        where: { flashSaleId: id },
      });

      // Create new product relations
      if (productIds.length > 0) {
        await prisma.flashSaleProduct.createMany({
          data: productIds.map((productId: string, index: number) => ({
            flashSaleId: id,
            productId,
            position: index,
          })),
        });
      }
    }

    // Fetch updated flash sale with products
    const updatedFlashSale = await prisma.flashSale.findUnique({
      where: { id },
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

    return NextResponse.json({ success: true, flashSale: updatedFlashSale });
  } catch (error) {
    console.error("Flash sale update error:", error);
    return NextResponse.json(
      { error: "Failed to update flash sale" },
      { status: 500 }
    );
  }
}

// DELETE - Delete flash sale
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

    await prisma.flashSale.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Flash sale delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete flash sale" },
      { status: 500 }
    );
  }
}
