import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    await prisma.product.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Product deletion error:", error);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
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

    // Delete existing images
    await prisma.productImage.deleteMany({
      where: { productId: id },
    });

    // Delete existing collection associations
    await prisma.collectionProduct.deleteMany({
      where: { productId: id },
    });

    // Update product
    const product = await prisma.product.update({
      where: { id },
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
        inStock,
        stockQuantity,
        featured,
        isNew,
        categoryId,
        // SEO
        metaTitle: metaTitle || null,
        metaDescription: metaDescription || null,
        metaKeywords: metaKeywords || null,
        images: {
          create: images.map((img: { url: string; alt?: string }, index: number) => ({
            url: img.url,
            alt: img.alt,
            position: index,
          })),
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
    console.error("Product update error:", error);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}
