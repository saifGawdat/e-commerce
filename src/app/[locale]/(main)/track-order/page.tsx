import { Suspense } from "react";
import { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { TrackOrderContent } from "./track-order-content";
import { Loader2 } from "lucide-react";

interface TrackOrderPageProps {
  params: Promise<{ locale: string }>;
}

export const metadata: Metadata = {
  title: "Track Your Order",
  description: "Track your Femlura order status and delivery progress.",
  robots: { index: false, follow: false },
};

function TrackOrderLoading() {
  return (
    <div className="min-h-screen pt-24 pb-16 flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-gold" />
    </div>
  );
}

export default async function TrackOrderPage({ params }: TrackOrderPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<TrackOrderLoading />}>
      <TrackOrderContent />
    </Suspense>
  );
}
