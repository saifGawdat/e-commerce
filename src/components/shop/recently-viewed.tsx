"use client";

import * as React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useRecentlyViewedStore } from "@/store/recently-viewed-store";
import { useFeatureSettings } from "@/providers/settings-provider";
import { formatPrice } from "@/lib/utils";
import { Clock, ChevronLeft, ChevronRight } from "lucide-react";

interface RecentlyViewedProps {
  currentProductId?: string;
  limit?: number;
}

export const RecentlyViewed: React.FC<RecentlyViewedProps> = ({
  currentProductId,
  limit = 6,
}) => {
  const t = useTranslations("recentlyViewed");
  const { settings } = useFeatureSettings();
  const items = useRecentlyViewedStore((state) => state.items);

  // Don't render if recently viewed is disabled
  if (!settings.recentlyViewedEnabled) {
    return null;
  }
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(false);

  // Filter out current product if on product page
  const displayItems = currentProductId
    ? items.filter((item) => item.productId !== currentProductId).slice(0, limit)
    : items.slice(0, limit);

  const checkScrollability = React.useCallback(() => {
    const container = scrollContainerRef.current;
    if (container) {
      setCanScrollLeft(container.scrollLeft > 0);
      setCanScrollRight(
        container.scrollLeft < container.scrollWidth - container.clientWidth - 10
      );
    }
  }, []);

  React.useEffect(() => {
    checkScrollability();
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener("scroll", checkScrollability);
      window.addEventListener("resize", checkScrollability);
    }
    return () => {
      container?.removeEventListener("scroll", checkScrollability);
      window.removeEventListener("resize", checkScrollability);
    };
  }, [checkScrollability, displayItems]);

  const scroll = (direction: "left" | "right") => {
    const container = scrollContainerRef.current;
    if (container) {
      const scrollAmount = 300;
      container.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  // Don't render if no items
  if (displayItems.length === 0) {
    return null;
  }

  return (
    <section className="py-12 border-t border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-gold" />
          <h2 className="font-heading text-xl">{t("title")}</h2>
        </div>

        {/* Navigation Arrows */}
        {displayItems.length > 3 && (
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:border-black transition-colors"
              aria-label={t("scrollLeft")}
            >
              <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
            </button>
            <button
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:border-black transition-colors"
              aria-label={t("scrollRight")}
            >
              <ChevronRight className="w-5 h-5 rtl:rotate-180" />
            </button>
          </div>
        )}
      </div>

      {/* Products Carousel */}
      <div
        ref={scrollContainerRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide pb-2 -mx-4 px-4"
        style={{ scrollSnapType: "x mandatory" }}
      >
        {displayItems.map((item) => (
          <Link
            key={item.id}
            href={`/product/${item.slug}`}
            className="group flex-shrink-0 w-[160px] md:w-[200px]"
            style={{ scrollSnapAlign: "start" }}
          >
            <div className="relative aspect-square bg-gray-100 mb-3 overflow-hidden rounded-lg">
              <Image
                src={item.image || "/placeholder.jpg"}
                alt={item.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <h3 className="text-sm font-medium truncate group-hover:text-gold transition-colors">
              {item.name}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {formatPrice(item.price)}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
};
