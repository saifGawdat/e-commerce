import { notFound } from "next/navigation";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { ProductDetail } from "./product-detail";
import { JsonLd } from "@/components/seo/json-ld";
import {
  siteConfig,
  generateProductSchema,
  generateBreadcrumbSchema,
} from "@/lib/seo.config";

interface ProductPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

async function getProduct(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: {
        orderBy: { position: "asc" },
      },
      category: {
        select: { id: true, name: true, nameAr: true, slug: true },
      },
      collections: {
        include: {
          collection: {
            select: { id: true, name: true, slug: true },
          },
        },
      },
    },
  });

  return product;
}

async function getRelatedProducts(categoryId: string, currentProductId: string) {
  return prisma.product.findMany({
    where: {
      categoryId,
      id: { not: currentProductId },
      inStock: true,
    },
    take: 4,
    include: {
      images: {
        orderBy: { position: "asc" },
        take: 2,
      },
      category: {
        select: { id: true, name: true, nameAr: true, slug: true },
      },
    },
  });
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return {
      title: "Product Not Found",
      description: "The product you're looking for could not be found.",
    };
  }

  const productUrl = `${siteConfig.url}/product/${product.slug}`;
  const images = product.images.map((img) => ({
    url: img.url,
    width: 1200,
    height: 1200,
    alt: product.metaTitle || product.name,
  }));

  // Use custom SEO fields if available, otherwise generate defaults
  const metaTitle = product.metaTitle || product.name;
  const metaDescription =
    product.metaDescription ||
    product.description?.slice(0, 160) ||
    `Discover ${product.name} from Femlura's ${product.category?.name || "luxury"} collection. Handcrafted with precision and elegance.`;

  const defaultKeywords = [
    product.name,
    product.category?.name || "jewelry",
    "luxury jewelry",
    "Femlura",
    "handcrafted",
    "Egyptian jewelry",
    product.material || "",
  ].filter(Boolean);

  const keywords = product.metaKeywords
    ? product.metaKeywords.split(",").map((k) => k.trim()).filter(Boolean)
    : defaultKeywords;

  return {
    title: metaTitle,
    description: metaDescription,
    keywords,
    alternates: {
      canonical: productUrl,
    },
    openGraph: {
      type: "website",
      title: `${metaTitle} | Femlura`,
      description: metaDescription,
      url: productUrl,
      siteName: siteConfig.name,
      images: images.length > 0 ? images : undefined,
      locale: siteConfig.locale,
    },
    twitter: {
      card: "summary_large_image",
      title: `${metaTitle} | Femlura`,
      description: metaDescription,
      images: images.length > 0 ? images[0].url : undefined,
      site: siteConfig.twitterHandle,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { locale, slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(product.categoryId, product.id);

  // Generate structured data
  const productSchema = generateProductSchema({
    name: product.name,
    description: product.description || `${product.name} from Femlura`,
    price: Number(product.price),
    images: product.images.map((img) => img.url),
    slug: product.slug,
    category: product.category?.name,
    inStock: product.inStock,
    sku: product.sku || undefined,
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Shop", url: "/shop" },
    ...(product.category
      ? [{ name: product.category.name, url: `/shop?category=${product.category.slug}` }]
      : []),
    { name: product.name, url: `/product/${product.slug}` },
  ]);

  return (
    <>
      <JsonLd data={productSchema} />
      <JsonLd data={breadcrumbSchema} />
      <ProductDetail
        locale={locale}
        product={{
          ...product,
          price: Number(product.price),
          comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
        }}
        relatedProducts={relatedProducts.map((p) => ({
          ...p,
          price: Number(p.price),
          comparePrice: p.comparePrice ? Number(p.comparePrice) : null,
        }))}
      />
    </>
  );
}
