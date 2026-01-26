import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { name, nameAr, slug, description, descriptionAr, image, featured } = body;

    // Check if slug is unique
    const existing = await prisma.collection.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { error: "A collection with this slug already exists" },
        { status: 400 }
      );
    }

    const collection = await prisma.collection.create({
      data: {
        name,
        nameAr,
        slug,
        description,
        descriptionAr,
        image,
        featured: featured || false,
      },
    });

    return NextResponse.json({ success: true, collection });
  } catch (error) {
    console.error("Collection creation error:", error);
    return NextResponse.json(
      { error: "Failed to create collection" },
      { status: 500 }
    );
  }
}
