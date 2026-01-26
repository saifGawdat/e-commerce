"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { StarRating } from "./star-rating";
import { cn } from "@/lib/utils";

interface ReviewSummaryProps {
  averageRating: number;
  totalReviews: number;
  distribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

export const ReviewSummary: React.FC<ReviewSummaryProps> = ({
  averageRating,
  totalReviews,
  distribution,
}) => {
  const t = useTranslations("reviews");

  const maxCount = Math.max(...Object.values(distribution), 1);

  return (
    <div className="flex flex-col md:flex-row gap-8 p-6 bg-gray-50 rounded-2xl">
      {/* Average Rating */}
      <div className="flex flex-col items-center justify-center md:min-w-[140px]">
        <p className="text-5xl font-bold text-gray-900">
          {averageRating.toFixed(1)}
        </p>
        <StarRating rating={averageRating} size="md" className="mt-2" />
        <p className="text-sm text-gray-500 mt-2">
          {t("basedOn", { count: totalReviews })}
        </p>
      </div>

      {/* Rating Distribution */}
      <div className="flex-1 space-y-2">
        {[5, 4, 3, 2, 1].map((rating) => {
          const count = distribution[rating as keyof typeof distribution];
          const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;

          return (
            <div key={rating} className="flex items-center gap-3">
              <span className="text-sm text-gray-600 w-12 flex items-center gap-1">
                {rating}
                <span className="text-amber-400">★</span>
              </span>
              <div className="flex-1 h-2.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-500",
                    rating >= 4
                      ? "bg-green-500"
                      : rating === 3
                        ? "bg-yellow-500"
                        : "bg-red-400"
                  )}
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="text-sm text-gray-500 w-10 text-right">
                {count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
