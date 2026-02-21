import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { readdir, stat, unlink } from "node:fs/promises";
import path from "node:path";

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"];

export async function GET() {
  try {
    const session = await auth();

    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");

    let files: string[];
    try {
      files = await readdir(uploadsDir);
    } catch {
      return NextResponse.json({ files: [] });
    }

    const imageFiles = files.filter((f) => {
      const ext = path.extname(f).toLowerCase();
      return IMAGE_EXTENSIONS.includes(ext) && !f.startsWith(".");
    });

    const fileDetails = await Promise.all(
      imageFiles.map(async (filename) => {
        const filePath = path.join(uploadsDir, filename);
        const fileStat = await stat(filePath);
        return {
          name: filename,
          url: `/uploads/${filename}`,
          size: fileStat.size,
          createdAt: fileStat.mtime.toISOString(),
        };
      })
    );

    fileDetails.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({ files: fileDetails });
  } catch (error) {
    console.error("Error listing media:", error);
    return NextResponse.json(
      { error: "Failed to list media" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();

    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const filename = request.nextUrl.searchParams.get("file");

    if (!filename) {
      return NextResponse.json(
        { error: "No file specified" },
        { status: 400 }
      );
    }

    // Prevent path traversal
    if (
      filename.includes("..") ||
      filename.includes("/") ||
      filename.includes("\\")
    ) {
      return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
    }

    const filePath = path.join(process.cwd(), "public", "uploads", filename);
    await unlink(filePath);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting file:", error);
    return NextResponse.json(
      { error: "Failed to delete file" },
      { status: 500 }
    );
  }
}
