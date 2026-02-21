"use client";

import * as React from "react";
import { Eye } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEngagement } from "@/providers/engagement-provider";
import { useVisitorHeartbeat } from "@/hooks/use-visitor-heartbeat";
import { cn } from "@/lib/utils";

interface LiveVisitorsBadgeProps {
  productId: string;
  className?: string;
}

export const LiveVisitorsBadge: React.FC<LiveVisitorsBadgeProps> = ({
  productId,
  className,
}) => {
  const t = useTranslations("engagement.liveVisitors");
  const { settings } = useEngagement();
  const [visitorCount, setVisitorCount] = React.useState<number | null>(null);

  // Send heartbeat to register presence
  useVisitorHeartbeat(productId, settings.liveVisitorsEnabled);

  // Fetch visitor count
  React.useEffect(() => {
    if (!settings.liveVisitorsEnabled) return;

    async function fetchCount() {
      try {
        const response = await fetch(`/api/engagement/visitors/count/${productId}`);
        if (response.ok) {
          const data = await response.json();
          setVisitorCount(data.count);
        }
      } catch (error) {
        console.error("Failed to fetch visitor count:", error);
      }
    }

    fetchCount();
    // Poll every 30 seconds
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, [productId, settings.liveVisitorsEnabled]);

  if (!settings.liveVisitorsEnabled || visitorCount === null || visitorCount < 1) {
    return null;
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 text-sm text-gray-600 bg-gray-50 px-3 py-1.5 rounded-full",
        className
      )}
    >
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
      </span>
      <Eye className="w-4 h-4 text-gray-500" />
      <span>
        {t("viewing", { count: visitorCount })}
      </span>
    </div>
  );
};
