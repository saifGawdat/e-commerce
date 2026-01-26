import { setRequestLocale } from "next-intl/server";
import {
  Hero,
  FeaturedCollections,
  BrandStory,
  FeaturedProducts,
  Craftsmanship,
  InstagramFeed,
} from "@/components/home";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <FeaturedCollections />
      <BrandStory />
      <FeaturedProducts />
      <Craftsmanship />
      <InstagramFeed />
    </>
  );
}
