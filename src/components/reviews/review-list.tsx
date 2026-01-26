"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { StarRating } from "./star-rating";
import { formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";
import { useLocale } from "next-intl";
import { CheckCircle2, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface Review {
  id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  isVerified: boolean;
  createdAt: string;
  user: {
    name: string | null;
    image: string | null;
  };
}

interface ReviewListProps {
  reviews: Review[];
  isLoading?: boolean;
}

export const ReviewList: React.FC<ReviewListProps> = ({
  reviews,
  isLoading = false,
}) => {
  const t = useTranslations("reviews");
  const locale = useLocale();
  const isArabic = locale === "ar";

  if (isLoading) {
    return (
      <div className="space-y-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-gray-200 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/4" />
                <div className="h-3 bg-gray-200 rounded w-1/3" />
                <div className="h-4 bg-gray-200 rounded w-full" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
          <User className="w-8 h-8 text-gray-400" />
        </div>
        <p className="text-gray-500">{t("noReviews")}</p>
        <p className="text-sm text-gray-400 mt-1">{t("beFirstToReview")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {reviews.map((review) => (
        <div
          key={review.id}
          className="p-5 bg-gray-50 rounded-xl border border-gray-100"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex items-center gap-3">
              {/* Avatar */}
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold/20 to-gold/10 flex items-center justify-center flex-shrink-0">
                {review.user.image ? (
                  <img
                    src={review.user.image}
                    alt={review.user.name || ""}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span className="text-gold font-semibold">
                    {(review.user.name || "A").charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium">
                    {review.user.name || t("anonymous")}
                  </p>
                  {review.isVerified && (
                    <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      {t("verifiedPurchase")}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500">
                  {formatDistanceToNow(new Date(review.createdAt), {
                    addSuffix: true,
                    locale: isArabic ? ar : undefined,
                  })}
                </p>
              </div>
            </div>
            <StarRating rating={review.rating} size="sm" />
          </div>

          {/* Content */}
          {review.title && (
            <h4 className="font-medium mb-2">{review.title}</h4>
          )}
          {review.comment && (
            <p className="text-gray-600 text-sm leading-relaxed">
              {review.comment}
            </p>
          )}
        </div>
      ))}
    </div>
  );
};
