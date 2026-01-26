"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Gem, Shield, Heart, Award } from "lucide-react";

const values = [
  {
    icon: Gem,
    title: "Premium Materials",
    description: "Only the finest gold, diamonds, and precious gems make it into our pieces.",
  },
  {
    icon: Shield,
    title: "Lifetime Warranty",
    description: "Every piece is backed by our commitment to lasting quality.",
  },
  {
    icon: Heart,
    title: "Handcrafted with Love",
    description: "Each creation is meticulously crafted by master artisans.",
  },
  {
    icon: Award,
    title: "Certified Authenticity",
    description: "All materials are certified and ethically sourced.",
  },
];

export const Craftsmanship: React.FC = () => {
  return (
    <section className="relative section-padding overflow-hidden">
      {/* Background Image with Overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-fixed"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=2000')",
        }}
      />
      <div className="absolute inset-0 bg-black/80" />

      {/* Content */}
      <div className="container-luxury relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center text-white mb-16"
        >
          <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4">
            Our Promise
          </p>
          <h2 className="font-heading text-h2 mb-4">
            Crafted to Perfection
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            We believe that true luxury lies in the details. Every piece we create
            embodies our unwavering commitment to excellence.
          </p>
        </motion.div>

        {/* Values Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {values.map((value, index) => (
            <motion.div
              key={value.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="text-center text-white"
            >
              <div className="w-16 h-16 border border-gold flex items-center justify-center mx-auto mb-6">
                <value.icon className="w-7 h-7 text-gold" />
              </div>
              <h3 className="font-heading text-lg mb-3">{value.title}</h3>
              <p className="text-sm text-gray-400">{value.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
