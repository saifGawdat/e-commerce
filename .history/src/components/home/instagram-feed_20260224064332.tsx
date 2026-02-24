"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Instagram, Loader2 } from "lucide-react";
import { useFeatureSettings } from "@/providers/settings-provider";
import { useTranslations } from "next-intl";

// Fallback images if no images are configured
const fallbackImages = [
  "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=400",
  "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=400",
  "https://images.unsplash.com/photo-1611085583191-a3b181a88401?q=80&w=400",
  "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=400",
  "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=400",
  "https://images.unsplash.com/photo-1617038220319-276d3cfab638?q=80&w=400",
];

interface InstagramData {
  enabled: boolean;
  handle: string;
  url: string;
  images: string[];
}

export const InstagramFeed: React.FC = () => {
  const { settings } = useFeatureSettings();
  const t = useTranslations("instagram");
  const [data, setData] = React.useState<InstagramData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch("/api/instagram");
        if (response.ok) {
          const result = await response.json();
          setData(result);
        }
      } catch (error) {
        console.error("Failed to fetch Instagram data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  // Don't render if disabled in settings
  if (!settings.instagramFeedEnabled) {
    return null;
  }

  // Show nothing while loading
  if (isLoading) {
    return null;
  }

  // Use data from API or fallbacks
  const handle = data?.handle || "@femlura";
  const url = data?.url || "https://instagram.com/femlura";
  const images = data?.images?.length ? data.images : fallbackImages;

  return (
    <section className="section-padding-sm bg-white">
      <div className="container-luxury">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4">
            {handle}
          </p>
          <h2 className="font-heading text-h2 mb-4">
            Follow Our Journey
          </h2>
          <p className="text-gray-500">
            Join our community and discover the art of elegance.
          </p>
        </motion.div>

        {/* Instagram Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {images.map((image, index) => (
            <motion.a
              key={index}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              className="group relative aspect-square overflow-hidden"
            >
              <Image
                src={image}
                alt={`Instagram post ${index + 1}`}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300 flex items-center justify-center">
                <Instagram className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            </motion.a>
          ))}
        </div>

        {/* Follow Button */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mt-10"
        >
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm uppercase tracking-wider hover:text-gold transition-colors"
          >
            <Instagram className="w-5 h-5" />
            Follow {handle}
          </a>
        </motion.div>
      </div>
    </section>
  );
};
