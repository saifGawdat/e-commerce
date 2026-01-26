"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Gem, Shield, Heart, Award } from "lucide-react";

export const Craftsmanship: React.FC = () => {
  const t = useTranslations("home.craftsmanship");

  const values = [
    {
      icon: Gem,
      titleKey: "values.premiumMaterials.title",
      descriptionKey: "values.premiumMaterials.description",
    },
    {
      icon: Shield,
      titleKey: "values.lifetimeWarranty.title",
      descriptionKey: "values.lifetimeWarranty.description",
    },
    {
      icon: Heart,
      titleKey: "values.handcrafted.title",
      descriptionKey: "values.handcrafted.description",
    },
    {
      icon: Award,
      titleKey: "values.certified.title",
      descriptionKey: "values.certified.description",
    },
  ];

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
            {t("tagline")}
          </p>
          <h2 className="font-heading text-h2 mb-4">
            {t("title")}
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            {t("description")}
          </p>
        </motion.div>

        {/* Values Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {values.map((value, index) => (
            <motion.div
              key={value.titleKey}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="text-center text-white"
            >
              <div className="w-16 h-16 border border-gold flex items-center justify-center mx-auto mb-6">
                <value.icon className="w-7 h-7 text-gold" />
              </div>
              <h3 className="font-heading text-lg mb-3">{t(value.titleKey)}</h3>
              <p className="text-sm text-gray-400">{t(value.descriptionKey)}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
