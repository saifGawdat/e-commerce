import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const {
      page,
      metaTitle,
      metaDescription,
      metaKeywords,
      metaTitleAr,
      metaDescriptionAr,
      metaKeywordsAr,
      ogImage,
    } = body;

    if (!page) {
      return NextResponse.json(
        { error: "Page identifier is required" },
        { status: 400 }
      );
    }

    const pageSeo = await prisma.pageSeo.upsert({
      where: { page },
      update: {
        metaTitle,
        metaDescription,
        metaKeywords,
        metaTitleAr: metaTitleAr || null,
        metaDescriptionAr: metaDescriptionAr || null,
        metaKeywordsAr: metaKeywordsAr || null,
        ogImage: ogImage || null,
      },
      create: {
        page,
        metaTitle,
        metaDescription,
        metaKeywords,
        metaTitleAr: metaTitleAr || null,
        metaDescriptionAr: metaDescriptionAr || null,
        metaKeywordsAr: metaKeywordsAr || null,
        ogImage: ogImage || null,
      },
    });

    return NextResponse.json({ success: true, pageSeo });
  } catch (error) {
    console.error("Page SEO update error:", error);
    return NextResponse.json(
      { error: "Failed to update page SEO" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get("page");

    if (!page) {
      return NextResponse.json(
        { error: "Page identifier is required" },
        { status: 400 }
      );
    }

    await prisma.pageSeo.delete({
      where: { page },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Page SEO delete error:", error);
    return NextResponse.json(
      { error: "Failed to reset page SEO" },
      { status: 500 }
    );
  }
}
