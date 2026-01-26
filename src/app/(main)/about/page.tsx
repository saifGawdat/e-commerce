import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Gem, Heart, Award, Shield } from "lucide-react";
import { siteConfig } from "@/lib/seo.config";

export const metadata: Metadata = {
  title: "About Us - Our Story & Craftsmanship",
  description: "Discover the story behind Femlura. Learn about our passion for craftsmanship, ethical sourcing, and our commitment to creating timeless luxury jewelry in Egypt.",
  keywords: [
    "about Femlura",
    "jewelry craftsmanship",
    "handcrafted jewelry",
    "ethical jewelry",
    "luxury jewelry Egypt",
    "jewelry artisans",
    "Femlura story",
  ],
  alternates: {
    canonical: `${siteConfig.url}/about`,
  },
  openGraph: {
    type: "website",
    title: "About Femlura - Our Story & Craftsmanship",
    description: "Discover the story behind Femlura. Learn about our passion for craftsmanship and commitment to creating timeless jewelry.",
    url: `${siteConfig.url}/about`,
    siteName: siteConfig.name,
    locale: siteConfig.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: "About Femlura - Our Story",
    description: "Discover the story behind Femlura and our passion for craftsmanship.",
    site: siteConfig.twitterHandle,
  },
};

const values = [
  {
    icon: Gem,
    title: "Premium Quality",
    description:
      "We source only the finest materials - from 18K gold to conflict-free diamonds - ensuring every piece meets our exacting standards.",
  },
  {
    icon: Heart,
    title: "Crafted with Passion",
    description:
      "Each piece is meticulously handcrafted by master artisans who pour their heart and soul into every detail.",
  },
  {
    icon: Award,
    title: "Timeless Design",
    description:
      "Our designs transcend trends, creating pieces that remain beautiful and relevant for generations to come.",
  },
  {
    icon: Shield,
    title: "Ethical Sourcing",
    description:
      "We are committed to ethical practices, ensuring all our materials are responsibly sourced and certified.",
  },
];

export default function AboutPage() {
  return (
    <div className="pt-24">
      {/* Hero Section */}
      <section className="relative h-[60vh] min-h-[500px] flex items-center justify-center">
        <Image
          src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?q=80&w=2000"
          alt="Jewelry craftsmanship"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 text-center text-white px-6">
          <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4">
            Our Story
          </p>
          <h1 className="font-heading text-h1 mb-4">The Art of Elegance</h1>
          <p className="text-lg text-gray-300 max-w-xl mx-auto">
            Where passion meets precision, and every piece tells a story of
            beauty, craftsmanship, and timeless elegance.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="section-padding bg-white">
        <div className="container-luxury">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4">
                Our Journey
              </p>
              <h2 className="font-heading text-h2 mb-6">
                A Legacy of Excellence
              </h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  Femlura was born from a simple yet profound belief: every
                  woman deserves to feel extraordinary. What started as a small
                  workshop in Cairo has blossomed into a celebrated jewelry
                  house, known for its exquisite craftsmanship and timeless
                  designs.
                </p>
                <p>
                  Our founder, driven by a deep passion for artistry, envisioned
                  a brand that would celebrate the unique beauty of every woman.
                  Today, that vision lives on in every piece we create, combining
                  traditional techniques with contemporary design sensibilities.
                </p>
                <p>
                  Each Femlura creation is more than just jewelry—it's a testament
                  to the artistry of our master craftsmen, the quality of our
                  materials, and our unwavering commitment to excellence.
                </p>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-[4/5] relative">
                <Image
                  src="https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=800"
                  alt="Jewelry crafting"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-8 -left-8 w-48 h-48 border-2 border-gold -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="section-padding bg-champagne-light">
        <div className="container-luxury">
          <div className="text-center mb-16">
            <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4">
              What We Stand For
            </p>
            <h2 className="font-heading text-h2 mb-4">Our Values</h2>
            <p className="text-gray-600 max-w-xl mx-auto">
              These core principles guide everything we do, from sourcing
              materials to the final polish on each piece.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value) => (
              <div key={value.title} className="text-center">
                <div className="w-16 h-16 border border-gold flex items-center justify-center mx-auto mb-6">
                  <value.icon className="w-7 h-7 text-gold" />
                </div>
                <h3 className="font-heading text-lg mb-3">{value.title}</h3>
                <p className="text-sm text-gray-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Craftsmanship Section */}
      <section className="section-padding bg-black text-white">
        <div className="container-luxury">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1">
              <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4">
                The Process
              </p>
              <h2 className="font-heading text-h2 mb-6">
                Masterful Craftsmanship
              </h2>
              <div className="space-y-4 text-gray-300">
                <p>
                  Every Femlura piece begins with a vision—a sketch that captures
                  the essence of elegance. From there, our master artisans bring
                  this vision to life through a meticulous process that combines
                  centuries-old techniques with modern precision.
                </p>
                <p>
                  Each gemstone is hand-selected for its brilliance and clarity.
                  Each setting is carefully crafted to showcase the stone's
                  natural beauty. Each piece is polished to perfection, ensuring
                  it catches the light just right.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-6 mt-10">
                <div>
                  <p className="font-heading text-3xl text-gold mb-2">50+</p>
                  <p className="text-sm text-gray-400">Hours per piece</p>
                </div>
                <div>
                  <p className="font-heading text-3xl text-gold mb-2">100%</p>
                  <p className="text-sm text-gray-400">Hand-crafted</p>
                </div>
                <div>
                  <p className="font-heading text-3xl text-gold mb-2">18K</p>
                  <p className="text-sm text-gray-400">Pure gold</p>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <div className="aspect-square relative">
                <Image
                  src="https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=800"
                  alt="Craftsmanship"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-white">
        <div className="container-luxury text-center">
          <h2 className="font-heading text-h2 mb-4">
            Experience the Art of Elegance
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto mb-8">
            Discover our collection and find the perfect piece to celebrate your
            unique beauty.
          </p>
          <Button size="lg" asChild>
            <Link href="/shop">
              Explore Collection
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
