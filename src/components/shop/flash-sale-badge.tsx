"use client";

import * as React from "react";
import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface FlashSaleBadgeProps {
  discountType: "PERCENTAGE" | "FIXED_AMOUNT";
  discountValue: number;
  className?: string;
  size?: "sm" | "md";
}

export const FlashSaleBadge: React.FC<FlashSaleBadgeProps> = ({
  discountType,
  discountValue,
  className,
  size = "sm",
}) => {
  const discountText =
    discountType === "PERCENTAGE"
      ? `-${discountValue}%`
      : `-E£${discountValue}`;

  const sizeClasses = {
    sm: "px-2 py-1 text-xs",
    md: "px-3 py-1.5 text-sm",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 bg-gradient-to-r from-red-600 to-red-500 text-white font-semibold rounded animate-pulse",
        sizeClasses[size],
        className
      )}
    >
      <Zap className={cn("fill-current", size === "sm" ? "w-3 h-3" : "w-4 h-4")} />
      <span>{discountText}</span>
    </div>
  );
};
