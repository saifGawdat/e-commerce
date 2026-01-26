"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { StarRating } from "./star-rating";
import { ReviewSummary } from "./review-summary";
import { ReviewList } from "./review-list";
import { ReviewForm } from "./review-form";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { MessageSquare, PenLine, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFeatureSettings } from "@/providers/settings-provider";

interface ReviewSectionProps {
  productSlug: string;
  initialData?: {
    reviews: any[];
    stats: {
      averageRating: number;
      totalReviews: number;
      distribution: {
        1: number;
        2: number;
        3: number;
        4: number;
        5: number;
      };
    };
  };
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({
  productSlug,
  initialData,
}) => {
  const t = useTranslations("reviews");
  const { data: session } = useSession();
  const { settings } = useFeatureSettings();
  const [showForm, setShowForm] = React.useState(false);

  // Don't render if reviews are disabled
  if (!settings.reviewsEnabled) {
    return null;
  }
  const [reviews, setReviews] = React.useState(initialData?.reviews || []);
  const [stats, setStats] = React.useState(
    initialData?.stats || {
      averageRating: 0,
      totalReviews: 0,
      distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    }
  );
  const [isLoading, setIsLoading] = React.useState(!initialData);
  const [page, setPage] = React.useState(1);
  const [hasMore, setHasMore] = React.useState(true);

  const fetchReviews = React.useCallback(async (pageNum: number, append = false) => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/products/${productSlug}/reviews?page=${pageNum}&limit=5`
      );
      const data = await response.json();

      if (append) {
        setReviews((prev) => [...prev, ...data.reviews]);
      } else {
        setReviews(data.reviews);
      }
      setStats(data.stats);
      setHasMore(pageNum < data.pagination.totalPages);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setIsLoading(false);
    }
  }, [productSlug]);

  React.useEffect(() => {
    if (!initialData) {
      fetchReviews(1);
    }
  }, [fetchReviews, initialData]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchReviews(nextPage, true);
  };

  const handleReviewSuccess = () => {
    setShowForm(false);
    // Refresh reviews
    fetchReviews(1);
    setPage(1);
  };

  return (
    <section className="py-12 border-t border-gray-100">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <MessageSquare className="w-6 h-6 text-gold" />
          <h2 className="font-heading text-2xl">{t("customerReviews")}</h2>
          {stats.totalReviews > 0 && (
            <span className="text-sm text-gray-500">
              ({stats.totalReviews})
            </span>
          )}
        </div>

        {session?.user ? (
          <Button
            variant="outline"
            onClick={() => setShowForm(!showForm)}
            className="gap-2"
          >
            <PenLine className="w-4 h-4" />
            {t("writeReview")}
          </Button>
        ) : (
          <Button asChild variant="outline" className="gap-2">
            <Link href="/auth/login">
              <PenLine className="w-4 h-4" />
              {t("loginToReview")}
            </Link>
          </Button>
        )}
      </div>

      {/* Review Form */}
      {showForm && session?.user && (
        <div className="mb-8 p-6 bg-white border border-gray-200 rounded-2xl">
          <h3 className="font-medium text-lg mb-4">{t("shareExperience")}</h3>
          <ReviewForm
            productSlug={productSlug}
            onSuccess={handleReviewSuccess}
          />
        </div>
      )}

      {/* Review Summary */}
      {stats.totalReviews > 0 && (
        <div className="mb-8">
          <ReviewSummary
            averageRating={stats.averageRating}
            totalReviews={stats.totalReviews}
            distribution={stats.distribution}
          />
        </div>
      )}

      {/* Reviews List */}
      <ReviewList reviews={reviews} isLoading={isLoading && page === 1} />

      {/* Load More */}
      {hasMore && reviews.length > 0 && (
        <div className="mt-8 text-center">
          <Button
            variant="outline"
            onClick={handleLoadMore}
            disabled={isLoading}
            className="gap-2"
          >
            <ChevronDown className="w-4 h-4" />
            {t("loadMore")}
          </Button>
        </div>
      )}
    </section>
  );
};
