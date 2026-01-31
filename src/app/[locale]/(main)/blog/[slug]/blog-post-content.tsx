"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { format } from "date-fns";
import {
  Calendar,
  User,
  Eye,
  ArrowLeft,
  Tag,
  Share2,
  Facebook,
  Twitter,
  Linkedin,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BlogPost {
  id: string;
  title: string;
  titleAr: string | null;
  slug: string;
  excerpt: string | null;
  excerptAr: string | null;
  content: string;
  contentAr: string | null;
  featuredImage: string | null;
  tags: string | null;
  tagsAr: string | null;
  publishedAt: Date | null;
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

interface RelatedPost {
  id: string;
  title: string;
  titleAr: string | null;
  slug: string;
  excerpt: string | null;
  excerptAr: string | null;
  featuredImage: string | null;
  publishedAt: Date | null;
  category: {
    name: string;
    nameAr: string | null;
    slug: string;
  } | null;
}

interface RecentPost {
  id: string;
  title: string;
  titleAr: string | null;
  slug: string;
  featuredImage: string | null;
  publishedAt: Date | null;
}

interface BlogCategory {
  id: string;
  name: string;
  nameAr: string | null;
  slug: string;
  _count: { posts: number };
}

interface BlogPostContentProps {
  post: BlogPost;
  relatedPosts: RelatedPost[];
  recentPosts: RecentPost[];
  categories: BlogCategory[];
}

export const BlogPostContent: React.FC<BlogPostContentProps> = ({
  post,
  relatedPosts,
  recentPosts,
  categories,
}) => {
  const locale = useLocale();
  const t = useTranslations("blog");

  const title = locale === "ar" && post.titleAr ? post.titleAr : post.title;
  const content =
    locale === "ar" && post.contentAr ? post.contentAr : post.content;
  const categoryName =
    locale === "ar" && post.category?.nameAr
      ? post.category.nameAr
      : post.category?.name;
  const tags =
    locale === "ar" && post.tagsAr ? post.tagsAr : post.tags;
  const tagList = tags?.split(",").map((t) => t.trim()).filter(Boolean) || [];

  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://femlura.com/blog/${post.slug}`;

  return (
    <div className="pt-24 min-h-screen bg-gray-50">
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative"
      >
        {post.featuredImage ? (
          <div className="relative h-[50vh] min-h-[400px]">
            <Image
              src={post.featuredImage}
              alt={title}
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16">
              <div className="container-luxury">
                {post.category && (
                  <Link
                    href={`/blog?category=${post.category.slug}`}
                    className="inline-block px-3 py-1 bg-gold text-black text-xs uppercase tracking-wider mb-4"
                  >
                    {categoryName}
                  </Link>
                )}
                <h1 className="font-heading text-3xl md:text-5xl text-white max-w-4xl">
                  {title}
                </h1>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-black text-white py-16 md:py-24">
            <div className="container-luxury">
              {post.category && (
                <Link
                  href={`/blog?category=${post.category.slug}`}
                  className="inline-block px-3 py-1 bg-gold text-black text-xs uppercase tracking-wider mb-4"
                >
                  {categoryName}
                </Link>
              )}
              <h1 className="font-heading text-3xl md:text-5xl max-w-4xl">
                {title}
              </h1>
            </div>
          </div>
        )}
      </motion.section>

      <div className="container-luxury py-12">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            {/* Meta */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-8 pb-8 border-b">
              {post.publishedAt && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {format(new Date(post.publishedAt), "MMMM d, yyyy")}
                </div>
              )}
              {post.author?.name && (
                <div className="flex items-center gap-2">
                  {post.author.image && (
                    <Image
                      src={post.author.image}
                      alt={post.author.name}
                      width={24}
                      height={24}
                      className="rounded-full"
                    />
                  )}
                  <User className="w-4 h-4" />
                  {post.author.name}
                </div>
              )}
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4" />
                {post.viewCount} {t("views")}
              </div>
            </div>

            {/* Content */}
            <div
              className="prose prose-lg max-w-none prose-headings:font-heading prose-a:text-gold prose-img:rounded-lg"
              dangerouslySetInnerHTML={{ __html: content }}
            />

            {/* Tags */}
            {tagList.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mt-8 pt-8 border-t">
                <Tag className="w-4 h-4 text-gray-400" />
                {tagList.map((tag) => (
                  <Link
                    key={tag}
                    href={`/blog?tag=${encodeURIComponent(tag)}`}
                    className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded hover:bg-gray-200 transition-colors"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            )}

            {/* Share */}
            <div className="flex items-center gap-4 mt-8 pt-8 border-t">
              <span className="flex items-center gap-2 text-sm text-gray-500">
                <Share2 className="w-4 h-4" />
                {t("share")}:
              </span>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                  shareUrl
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 flex items-center justify-center bg-gray-100 text-gray-600 rounded hover:bg-blue-600 hover:text-white transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(
                  shareUrl
                )}&text=${encodeURIComponent(title)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 flex items-center justify-center bg-gray-100 text-gray-600 rounded hover:bg-black hover:text-white transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(
                  shareUrl
                )}&title=${encodeURIComponent(title)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 flex items-center justify-center bg-gray-100 text-gray-600 rounded hover:bg-blue-700 hover:text-white transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>

            {/* Back to Blog */}
            <div className="mt-8">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-black transition-colors"
              >
                <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                {t("backToBlog")}
              </Link>
            </div>
          </motion.article>

          {/* Sidebar */}
          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-8"
          >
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
                        className={cn(
                          "flex items-center justify-between text-gray-600 hover:text-black transition-colors",
                          cat.id === post.category?.id && "font-medium text-black"
                        )}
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

            {/* Recent Posts */}
            {recentPosts.length > 0 && (
              <div className="bg-white rounded-lg p-6">
                <h3 className="font-heading text-lg mb-4 border-b pb-2">
                  {t("recentPosts")}
                </h3>
                <ul className="space-y-4">
                  {recentPosts.map((recentPost) => {
                    const recentTitle =
                      locale === "ar" && recentPost.titleAr
                        ? recentPost.titleAr
                        : recentPost.title;
                    return (
                      <li key={recentPost.id}>
                        <Link
                          href={`/blog/${recentPost.slug}`}
                          className="flex gap-3 group"
                        >
                          <div className="w-16 h-16 relative flex-shrink-0 bg-gray-100 rounded overflow-hidden">
                            {recentPost.featuredImage ? (
                              <Image
                                src={recentPost.featuredImage}
                                alt={recentTitle}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <FileText className="w-6 h-6 text-gray-300" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium line-clamp-2 group-hover:text-gold transition-colors">
                              {recentTitle}
                            </h4>
                            {recentPost.publishedAt && (
                              <p className="text-xs text-gray-500 mt-1">
                                {format(
                                  new Date(recentPost.publishedAt),
                                  "MMM d, yyyy"
                                )}
                              </p>
                            )}
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </motion.aside>
        </div>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-16 pt-16 border-t"
          >
            <h2 className="font-heading text-2xl mb-8">{t("relatedPosts")}</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {relatedPosts.map((relatedPost) => {
                const relatedTitle =
                  locale === "ar" && relatedPost.titleAr
                    ? relatedPost.titleAr
                    : relatedPost.title;
                const relatedExcerpt =
                  locale === "ar" && relatedPost.excerptAr
                    ? relatedPost.excerptAr
                    : relatedPost.excerpt;
                return (
                  <article key={relatedPost.id} className="group">
                    <Link href={`/blog/${relatedPost.slug}`}>
                      <div className="relative aspect-[16/10] overflow-hidden bg-gray-100 rounded-lg mb-4">
                        {relatedPost.featuredImage ? (
                          <Image
                            src={relatedPost.featuredImage}
                            alt={relatedTitle}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <FileText className="w-12 h-12 text-gray-300" />
                          </div>
                        )}
                      </div>
                      <h3 className="font-heading text-lg group-hover:text-gold transition-colors line-clamp-2 mb-2">
                        {relatedTitle}
                      </h3>
                      {relatedExcerpt && (
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {relatedExcerpt}
                        </p>
                      )}
                    </Link>
                  </article>
                );
              })}
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
};
