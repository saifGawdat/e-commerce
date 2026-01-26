"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const BrandStory: React.FC = () => {
  const t = useTranslations("home.brandStory");
  const containerRef = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [100, -100]);

  return (
    <section ref={containerRef} className="section-padding bg-champagne-light overflow-hidden">
      <div className="container-luxury">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="relative aspect-[4/5] overflow-hidden">
              <motion.div style={{ y }} className="absolute inset-0">
                <Image
                  src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?q=80&w=1000"
                  alt="Jewelry craftsmanship"
                  fill
                  className="object-cover scale-125"
                />
              </motion.div>
            </div>
            {/* Decorative Element */}
            <div className="absolute -bottom-6 -right-6 rtl:-left-6 rtl:right-auto w-32 h-32 border border-gold" />
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="lg:ps-8"
          >
            <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4">
              {t("tagline")}
            </p>
            <h2 className="font-heading text-h2 mb-6">
              {t("title")}
            </h2>
            <div className="space-y-4 text-gray-600 mb-8">
              <p>{t("paragraph1")}</p>
              <p>{t("paragraph2")}</p>
            </div>

            {/* Quote */}
            <blockquote className="border-s-2 border-gold ps-6 my-8">
              <p className="font-accent text-2xl italic text-gray-800">
                {t("quote")}
              </p>
              <footer className="mt-4 text-sm text-gray-500">
                {t("quoteAuthor")}
              </footer>
            </blockquote>

            <Button variant="secondary" asChild>
              <Link href="/about">
                {t("cta")}
                <ArrowRight className="w-4 h-4 ms-2 rtl:rotate-180" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
