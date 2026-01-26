import {
  Hero,
  FeaturedCollections,
  BrandStory,
  FeaturedProducts,
  Craftsmanship,
  InstagramFeed,
} from "@/components/home";

export default function HomePage() {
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
