"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const collections = [
  {
    id: 1,
    name: "Signature Collection",
    description: "Our iconic pieces that define luxury",
    image: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?q=80&w=1000",
    href: "/collections/signature",
  },
  {
    id: 2,
    name: "Bridal Collection",
    description: "Exquisite pieces for your special day",
    image: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=1000",
    href: "/collections/bridal",
  },
  {
    id: 3,
    name: "Everyday Elegance",
    description: "Refined pieces for daily luxury",
    image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=1000",
    href: "/collections/everyday-elegance",
  },
];

export const FeaturedCollections: React.FC = () => {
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
            Our Collections
          </p>
          <h2 className="font-heading text-h2 mb-4">
            Curated for Excellence
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto">
            Each collection tells a unique story, crafted with passion and
            designed to become a treasured part of your journey.
          </p>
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
              <Link href={collection.href} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden mb-6">
                  <Image
                    src={collection.image}
                    alt={collection.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/20 transition-opacity duration-300 group-hover:opacity-0" />
                  <div className="absolute inset-0 flex items-end p-6">
                    <div className="bg-white/90 backdrop-blur-sm p-4 w-full transform translate-y-full opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      <span className="flex items-center gap-2 text-sm font-medium">
                        Explore Collection
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </div>
                <h3 className="font-heading text-xl mb-2 group-hover:text-gold transition-colors">
                  {collection.name}
                </h3>
                <p className="text-sm text-gray-500">{collection.description}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
