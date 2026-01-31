export const dynamic = "force-dynamic";

import Link from "next/link";
import Image from "next/image";
import prisma from "@/lib/prisma";
import { Plus, FolderOpen, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeleteBlogCategoryButton } from "./delete-button";

async function getCategories() {
  return prisma.blogCategory.findMany({
    orderBy: { position: "asc" },
    include: {
      _count: {
        select: { posts: true },
      },
    },
  });
}

export default async function BlogCategoriesPage() {
  const categories = await getCategories();

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-heading">Blog Categories</h1>
          <p className="text-gray-500 mt-1">
            Organize your blog posts ({categories.length} categories)
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" asChild>
            <Link href="/admin/blog/posts">All Posts</Link>
          </Button>
          <Button asChild>
            <Link href="/admin/blog/categories/new">
              <Plus className="w-4 h-4 mr-2" />
              New Category
            </Link>
          </Button>
        </div>
      </div>

      {/* Categories Table */}
      {categories.length > 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Slug
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Posts
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Position
                </th>
                <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categories.map((category) => (
                <tr key={category.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gray-100 relative flex-shrink-0 rounded overflow-hidden">
                        {category.image ? (
                          <Image
                            src={category.image}
                            alt={category.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <FolderOpen className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{category.name}</p>
                        {category.nameAr && (
                          <p className="text-sm text-gray-500" dir="rtl">
                            {category.nameAr}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {category.slug}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {category._count.posts} posts
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {category.position}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/blog/categories/${category.id}`}
                        className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <DeleteBlogCategoryButton
                        categoryId={category.id}
                        categoryName={category.name}
                        postsCount={category._count.posts}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <FolderOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No categories yet</h3>
          <p className="text-gray-500 mb-6">
            Create categories to organize your blog posts.
          </p>
          <Button asChild>
            <Link href="/admin/blog/categories/new">
              <Plus className="w-4 h-4 mr-2" />
              Create Category
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
