"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

interface Collection {
  id: string;
  name: string;
  nameAr?: string;
  slug: string;
  description?: string;
  descriptionAr?: string;
  image?: string;
  featured: boolean;
  _count: {
    products: number;
  };
}

export const FeaturedCollections: React.FC = () => {
  const locale = useLocale();
  const t = useTranslations("home.featuredCollections");
  const [collections, setCollections] = React.useState<Collection[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchCollections = async () => {
      try {
        const response = await fetch("/api/collections");
        const data = await response.json();
        setCollections(data.data.slice(0, 3)); // Take first 3 collections
      } catch (error) {
        console.error("Error fetching collections:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCollections();
  }, []);

  if (loading) {
    return (
      <section className="section-padding bg-white">
        <div className="container-luxury">
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-[3/4] bg-gray-200 mb-6"></div>
                <div className="h-6 bg-gray-200 mb-2"></div>
                <div className="h-4 bg-gray-200"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (collections.length === 0) {
    return null;
  }

  return (
    <section className="section-padding bg-white">
      <div className="container-luxury">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4">
            {t("tagline")}
          </p>
          <h2 className="font-heading text-h2 mb-4">{t("title")}</h2>
          <p className="text-gray-500 max-w-xl mx-auto">{t("description")}</p>
        </motion.div>

        {/* Collections Grid */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {collections.map((collection, index) => (
            <motion.div
              key={collection.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <Link
                href={`/collections/${collection.slug}`}
                className="group block"
              >
                <div className="relative aspect-[3/4] overflow-hidden mb-6">
                  <Image
                    src={
                      collection.image ||
                      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=1000"
                    }
                    alt={
                      locale === "ar"
                        ? collection.nameAr || collection.name
                        : collection.name
                    }
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/20 transition-opacity duration-300 group-hover:opacity-0" />
                  <div className="absolute inset-0 flex items-end p-6">
                    <div className="bg-white/90 backdrop-blur-sm p-4 w-full transform translate-y-full opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      <span className="flex items-center gap-2 text-sm font-medium">
                        {t("shopNow")}
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </div>
                <h3 className="font-heading text-xl mb-2 group-hover:text-gold transition-colors">
                  {locale === "ar"
                    ? collection.nameAr || collection.name
                    : collection.name}
                </h3>
                <p className="text-sm text-gray-500">
                  {locale === "ar"
                    ? collection.descriptionAr || collection.description
                    : collection.description}
                </p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
