export const dynamic = "force-dynamic";

import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";
import { PostForm } from "../post-form";
import { authOptions } from "@/lib/auth";

async function getCategories() {
  return prisma.blogCategory.findMany({
    orderBy: { position: "asc" },
    select: { id: true, name: true },
  });
}

export default async function NewBlogPostPage() {
  const [categories, session] = await Promise.all([
    getCategories(),
    getServerSession(authOptions),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-heading mb-8">Create Blog Post</h1>
      <PostForm
        categories={categories}
        authorId={session?.user?.id}
      />
    </div>
  );
}
