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

    // Delete collection products first
    await prisma.collectionProduct.deleteMany({
      where: { collectionId: id },
    });

    await prisma.collection.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Collection deletion error:", error);
    return NextResponse.json(
      { error: "Failed to delete collection" },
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

    const { name, nameAr, slug, description, descriptionAr, image, featured, metaTitle, metaDescription, metaKeywords, productIds } = body;

    // Delete existing product associations
    await prisma.collectionProduct.deleteMany({
      where: { collectionId: id },
    });

    const collection = await prisma.collection.update({
      where: { id },
      data: {
        name,
        nameAr,
        slug,
        description,
        descriptionAr,
        image,
        featured,
        metaTitle,
        metaDescription,
        metaKeywords,
        products: {
          create: productIds?.map((productId: string, index: number) => ({
            productId,
            position: index,
          })) || [],
        },
      },
      include: {
        products: true,
      },
    });

    return NextResponse.json({ success: true, collection });
  } catch (error) {
    console.error("Collection update error:", error);
    return NextResponse.json(
      { error: "Failed to update collection" },
      { status: 500 }
    );
  }
}
