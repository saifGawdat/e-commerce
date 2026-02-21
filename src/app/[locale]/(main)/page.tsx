import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import {
  Hero,
  FeaturedCollections,
  BrandStory,
  FeaturedProducts,
  Craftsmanship,
  InstagramFeed,
  FlashSalesSection,
} from "@/components/home";
import { getPageSeo } from "@/lib/get-page-seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const seo = await getPageSeo("home", locale);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://femlura.com";

  return {
    title: seo.metaTitle,
    description: seo.metaDescription,
    keywords: seo.metaKeywords,
    alternates: {
      canonical: siteUrl,
    },
    openGraph: {
      type: "website",
      title: seo.metaTitle,
      description: seo.metaDescription,
      url: siteUrl,
      siteName: "Femlura",
      images: seo.ogImage ? [{ url: seo.ogImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: seo.metaTitle,
      description: seo.metaDescription,
    },
  };
}

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <FlashSalesSection />
      <FeaturedCollections />
      <BrandStory />
      <FeaturedProducts />
      <Craftsmanship />
      <InstagramFeed />
    </>
  );
}
