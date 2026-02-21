"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Calendar, User, Eye, ArrowRight, FileText, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface BlogPost {
  id: string;
  title: string;
  titleAr: string | null;
  slug: string;
  excerpt: string | null;
  excerptAr: string | null;
  featuredImage: string | null;
  tags: string | null;
  tagsAr: string | null;
  publishedAt: string | Date | null;
  featured: boolean;
  viewCount: number;
  category: {
    id: string;
    name: string;
    nameAr: string | null;
    slug: string;
  } | null;
  author: {
    id: string;
    name: string | null;
    image: string | null;
  } | null;
}

interface BlogCategory {
  id: string;
  name: string;
  nameAr: string | null;
  slug: string;
  _count: { posts: number };
}

interface BlogContentProps {
  posts: BlogPost[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  categories: BlogCategory[];
  currentCategory?: string;
}

interface BlogCardProps {
  post: BlogPost;
  index: number;
  featured?: boolean;
}

const BlogCard: React.FC<BlogCardProps> = ({ post, index, featured }) => {
  const locale = useLocale();
  const t = useTranslations("blog");

  const title = locale === "ar" && post.titleAr ? post.titleAr : post.title;
  const excerpt =
    locale === "ar" && post.excerptAr ? post.excerptAr : post.excerpt;
  const categoryName =
    locale === "ar" && post.category?.nameAr
      ? post.category.nameAr
      : post.category?.name;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className={cn(
        "group bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow",
        featured && "lg:col-span-2 lg:row-span-2"
      )}
    >
      <Link href={`/blog/${post.slug}`} className="block">
        {/* Image */}
        <div
          className={cn(
            "relative overflow-hidden bg-gray-100",
            featured ? "aspect-[16/9]" : "aspect-[16/10]"
          )}
        >
          {post.featuredImage ? (
            <Image
              src={post.featuredImage}
              alt={title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes={featured ? "100vw" : "(max-width: 768px) 100vw, 33vw"}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <FileText className="w-12 h-12 text-gray-300" />
            </div>
          )}
          {post.category && (
            <span className="absolute top-4 left-4 px-3 py-1 bg-black text-white text-xs uppercase tracking-wider">
              {categoryName}
            </span>
          )}
          {post.featured && (
            <span className="absolute top-4 right-4 px-3 py-1 bg-gold text-black text-xs uppercase tracking-wider">
              {t("featured")}
            </span>
          )}
        </div>

        {/* Content */}
        <div className={cn("p-6", featured && "lg:p-8")}>
          {/* Meta */}
          <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
            {post.publishedAt && (
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {format(new Date(post.publishedAt), "MMM d, yyyy")}
              </div>
            )}
            {post.author?.name && (
              <div className="flex items-center gap-1">
                <User className="w-3 h-3" />
                {post.author.name}
              </div>
            )}
            <div className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {post.viewCount}
            </div>
          </div>

          {/* Title */}
          <h2
            className={cn(
              "font-heading text-black group-hover:text-gold transition-colors mb-3 line-clamp-2",
              featured ? "text-2xl lg:text-3xl" : "text-lg"
            )}
          >
            {title}
          </h2>

          {/* Excerpt */}
          {excerpt && (
            <p
              className={cn(
                "text-gray-600 line-clamp-2 mb-4",
                featured ? "text-base" : "text-sm"
              )}
            >
              {excerpt}
            </p>
          )}

          {/* Read More */}
          <span className="inline-flex items-center gap-2 text-sm font-medium text-black group-hover:text-gold transition-colors">
            {t("readMore")}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform rtl:rotate-180" />
          </span>
        </div>
      </Link>
    </motion.article>
  );
};

export const BlogContent: React.FC<BlogContentProps> = ({
  posts,
  pagination,
  categories,
  currentCategory,
}) => {
  const locale = useLocale();
  const t = useTranslations("blog");

  const featuredPost = posts.find((p) => p.featured);
  const regularPosts = posts.filter((p) => !p.featured || p.id !== featuredPost?.id);

  return (
    <div className="pt-24 min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="bg-black text-white py-16">
        <div className="container-luxury text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4">
            {t("tagline")}
          </p>
          <h1 className="font-heading text-4xl md:text-5xl mb-4">{t("title")}</h1>
          <p className="text-gray-400 max-w-xl mx-auto">{t("description")}</p>
        </div>
      </section>

      <div className="container-luxury py-12">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Category Filter */}
            <div className="flex flex-wrap gap-2 mb-8">
              <Link
                href="/blog"
                className={cn(
                  "px-4 py-2 text-sm rounded-full transition-colors",
                  !currentCategory
                    ? "bg-black text-white"
                    : "bg-white text-gray-600 hover:bg-gray-100"
                )}
              >
                {t("allPosts")}
              </Link>
              {categories.map((cat) => {
                const catName =
                  locale === "ar" && cat.nameAr ? cat.nameAr : cat.name;
                return (
                  <Link
                    key={cat.id}
                    href={`/blog?category=${cat.slug}`}
                    className={cn(
                      "px-4 py-2 text-sm rounded-full transition-colors",
                      currentCategory === cat.slug
                        ? "bg-black text-white"
                        : "bg-white text-gray-600 hover:bg-gray-100"
                    )}
                  >
                    {catName} ({cat._count.posts})
                  </Link>
                );
              })}
            </div>

            {/* Posts Grid */}
            {posts.length > 0 ? (
              <>
                <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-6">
                  {featuredPost && (
                    <BlogCard post={featuredPost} index={0} featured />
                  )}
                  {regularPosts.map((post, index) => (
                    <BlogCard key={post.id} post={post} index={index + 1} />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-12">
                    {pagination.page > 1 && (
                      <Link
                        href={`/blog?page=${pagination.page - 1}${
                          currentCategory ? `&category=${currentCategory}` : ""
                        }`}
                        className="p-2 bg-white rounded hover:bg-gray-100 transition-colors"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </Link>
                    )}
                    {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(
                      (pageNum) => (
                        <Link
                          key={pageNum}
                          href={`/blog?page=${pageNum}${
                            currentCategory ? `&category=${currentCategory}` : ""
                          }`}
                          className={cn(
                            "w-10 h-10 flex items-center justify-center rounded transition-colors",
                            pageNum === pagination.page
                              ? "bg-black text-white"
                              : "bg-white hover:bg-gray-100"
                          )}
                        >
                          {pageNum}
                        </Link>
                      )
                    )}
                    {pagination.page < pagination.pages && (
                      <Link
                        href={`/blog?page=${pagination.page + 1}${
                          currentCategory ? `&category=${currentCategory}` : ""
                        }`}
                        className="p-2 bg-white rounded hover:bg-gray-100 transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </Link>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16 bg-white rounded-lg">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">{t("noPosts")}</h3>
                <p className="text-gray-500">{t("noPostsDescription")}</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-8">
            {/* Categories */}
            <div className="bg-white rounded-lg p-6">
              <h3 className="font-heading text-lg mb-4 border-b pb-2">
                {t("categories")}
              </h3>
              <ul className="space-y-2">
                {categories.map((cat) => {
                  const catName =
                    locale === "ar" && cat.nameAr ? cat.nameAr : cat.name;
                  return (
                    <li key={cat.id}>
                      <Link
                        href={`/blog?category=${cat.slug}`}
                        className="flex items-center justify-between text-gray-600 hover:text-black transition-colors"
                      >
                        <span>{catName}</span>
                        <span className="text-sm text-gray-400">
                          ({cat._count.posts})
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Newsletter CTA */}
            <div className="bg-black text-white rounded-lg p-6">
              <h3 className="font-heading text-lg mb-2">{t("newsletterTitle")}</h3>
              <p className="text-gray-400 text-sm mb-4">
                {t("newsletterDescription")}
              </p>
              <Link
                href="/#newsletter"
                className="block w-full py-2 text-center bg-gold text-black text-sm font-medium rounded hover:bg-gold/90 transition-colors"
              >
                {t("subscribe")}
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
