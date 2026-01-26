"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { formatPrice } from "@/lib/utils";
import {
  Eye,
  Users,
  ShoppingCart,
  Heart,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { PeriodFilter } from "@/components/admin/analytics/period-filter";
import { StatsCard } from "@/components/admin/analytics/stats-card";

interface AnalyticsData {
  stats: {
    totalViews: number;
    uniqueVisitors: number;
    addToCartClicks: number;
    addToWishlistClicks: number;
    buyNowClicks: number;
  };
  topProducts: Array<{
    product: {
      id: string;
      name: string;
      slug: string;
      price: number;
      images: Array<{ url: string }>;
    };
    views: number;
  }>;
  viewsBySource: Array<{
    source: string;
    count: number;
  }>;
  dailyViews: Array<{
    date: string;
    count: number;
  }>;
  period: {
    from: string;
    to: string;
  };
}

export default function AnalyticsPage() {
  const [data, setData] = React.useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [period, setPeriod] = React.useState("week");
  const [customRange, setCustomRange] = React.useState<{ start: string; end: string } | null>(null);

  const fetchAnalytics = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ period });
      if (customRange) {
        params.set("startDate", customRange.start);
        params.set("endDate", customRange.end);
      }

      const response = await fetch(`/api/admin/analytics/products?${params}`);
      if (response.ok) {
        const result = await response.json();
        setData(result);
      }
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
    } finally {
      setIsLoading(false);
    }
  }, [period, customRange]);

  React.useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const handlePeriodChange = (newPeriod: string, range?: { start: string; end: string }) => {
    setPeriod(newPeriod);
    setCustomRange(range || null);
  };

  const sourceLabels: Record<string, string> = {
    direct: "Direct",
    search: "Search",
    category: "Category",
    collection: "Collection",
    home: "Home Page",
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">Product Analytics</h1>
          <p className="text-gray-500 text-sm mt-1">
            Track product views and customer engagement
          </p>
        </div>
        <PeriodFilter value={period} onChange={handlePeriodChange} />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
        </div>
      ) : data ? (
        <div className="space-y-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <StatsCard
              title="Total Views"
              value={data.stats.totalViews.toLocaleString()}
              icon={Eye}
            />
            <StatsCard
              title="Unique Visitors"
              value={data.stats.uniqueVisitors.toLocaleString()}
              icon={Users}
            />
            <StatsCard
              title="Add to Cart"
              value={data.stats.addToCartClicks.toLocaleString()}
              icon={ShoppingCart}
            />
            <StatsCard
              title="Add to Wishlist"
              value={data.stats.addToWishlistClicks.toLocaleString()}
              icon={Heart}
            />
            <StatsCard
              title="Buy Now"
              value={data.stats.buyNowClicks.toLocaleString()}
              icon={TrendingUp}
            />
          </div>

          {/* Period Info */}
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Calendar className="w-4 h-4" />
            <span>
              {format(new Date(data.period.from), "MMM d, yyyy")} -{" "}
              {format(new Date(data.period.to), "MMM d, yyyy")}
            </span>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Top Products */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="font-semibold mb-4">Top Viewed Products</h2>
              <div className="space-y-4">
                {data.topProducts.length > 0 ? (
                  data.topProducts.map((item, index) => (
                    <div
                      key={item.product?.id || index}
                      className="flex items-center gap-4"
                    >
                      <span className="text-sm text-gray-400 w-6">
                        #{index + 1}
                      </span>
                      <div className="w-12 h-12 bg-gray-100 relative flex-shrink-0">
                        {item.product?.images?.[0]?.url && (
                          <Image
                            src={item.product.images[0].url}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/admin/products/${item.product?.id}`}
                          className="font-medium text-sm hover:text-gold transition-colors truncate block"
                        >
                          {item.product?.name || "Unknown Product"}
                        </Link>
                        <p className="text-xs text-gray-500">
                          {formatPrice(Number(item.product?.price || 0))}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{item.views.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">views</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No data available</p>
                )}
              </div>
            </div>

            {/* Traffic Sources */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="font-semibold mb-4">Traffic Sources</h2>
              <div className="space-y-4">
                {data.viewsBySource.length > 0 ? (
                  data.viewsBySource.map((source) => {
                    const percentage = Math.round(
                      (source.count / data.stats.totalViews) * 100
                    );
                    return (
                      <div key={source.source}>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span>{sourceLabels[source.source] || source.source}</span>
                          <span className="text-gray-500">
                            {source.count.toLocaleString()} ({percentage}%)
                          </span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gold rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-gray-500 text-sm">No data available</p>
                )}
              </div>
            </div>
          </div>

          {/* Daily Views Chart (simple bar representation) */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="font-semibold mb-4">Daily Views</h2>
            {data.dailyViews.length > 0 ? (
              <div className="h-48 flex items-end gap-1">
                {data.dailyViews.map((day, index) => {
                  const maxCount = Math.max(...data.dailyViews.map((d) => d.count));
                  const height = maxCount > 0 ? (day.count / maxCount) * 100 : 0;
                  return (
                    <div
                      key={index}
                      className="flex-1 flex flex-col items-center group"
                    >
                      <div className="relative w-full">
                        <div
                          className="w-full bg-gold/20 hover:bg-gold/40 transition-colors rounded-t"
                          style={{ height: `${height}%`, minHeight: day.count > 0 ? "4px" : "0" }}
                        />
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          {day.count} views
                        </div>
                      </div>
                      <span className="text-[10px] text-gray-400 mt-1">
                        {format(new Date(day.date), "d")}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No data available</p>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">
          Failed to load analytics data
        </div>
      )}
    </div>
  );
}
