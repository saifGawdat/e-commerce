import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { name, nameAr, slug, description, image, position, metaTitle, metaDescription, metaKeywords } = body;

    // Check if slug is unique
    const existing = await prisma.category.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { error: "A category with this slug already exists" },
        { status: 400 }
      );
    }

    const category = await prisma.category.create({
      data: {
        name,
        nameAr,
        slug,
        description,
        image,
        position: position || 0,
        metaTitle,
        metaDescription,
        metaKeywords,
      },
    });

    return NextResponse.json({ success: true, category });
  } catch (error) {
    console.error("Category creation error:", error);
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}
