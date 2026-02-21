"use client";

import * as React from "react";
import { AlertTriangle, Flame } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEngagement } from "@/providers/engagement-provider";
import { cn } from "@/lib/utils";

interface StockAlertBadgeProps {
  quantity: number;
  className?: string;
  variant?: "default" | "compact";
}

export const StockAlertBadge: React.FC<StockAlertBadgeProps> = ({
  quantity,
  className,
  variant = "default",
}) => {
  const t = useTranslations("engagement.stockAlert");
  const { settings } = useEngagement();

  if (!settings.stockAlertEnabled) return null;

  const threshold = settings.stockAlertThreshold || 10;
  const showExact = settings.stockAlertShowExact;

  // Only show if stock is at or below threshold and in stock
  if (quantity > threshold || quantity <= 0) return null;

  const isVeryLow = quantity <= 3;
  const isLow = quantity <= threshold;

  if (variant === "compact") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded",
          isVeryLow
            ? "bg-red-100 text-red-700"
            : "bg-orange-100 text-orange-700",
          className
        )}
      >
        {isVeryLow ? (
          <Flame className="w-3 h-3" />
        ) : (
          <AlertTriangle className="w-3 h-3" />
        )}
        {showExact
          ? t("onlyLeft", { count: quantity })
          : t("lowStock")}
      </span>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg",
        isVeryLow
          ? "bg-red-50 border border-red-200"
          : "bg-orange-50 border border-orange-200",
        className
      )}
    >
      <div
        className={cn(
          "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
          isVeryLow ? "bg-red-100" : "bg-orange-100"
        )}
      >
        {isVeryLow ? (
          <Flame className={cn("w-4 h-4", "text-red-600")} />
        ) : (
          <AlertTriangle className={cn("w-4 h-4", "text-orange-600")} />
        )}
      </div>
      <div>
        <p
          className={cn(
            "text-sm font-medium",
            isVeryLow ? "text-red-800" : "text-orange-800"
          )}
        >
          {showExact
            ? t("onlyLeftTitle", { count: quantity })
            : t("lowStockTitle")}
        </p>
        <p
          className={cn(
            "text-xs",
            isVeryLow ? "text-red-600" : "text-orange-600"
          )}
        >
          {t("orderSoon")}
        </p>
      </div>
    </div>
  );
};
