"use client";

import * as React from "react";
import Image from "next/image";
import { useTranslations, useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import {
  Search,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  AlertCircle,
  MapPin,
  ShoppingBag,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, cn } from "@/lib/utils";

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: string;
  size: string | null;
  image: string | null;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  shippingName: string;
  shippingCity: string;
  shippingGov: string;
  subtotal: string;
  shippingFee: string;
  discountAmount: string;
  total: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
}

const statusOrder = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

export const TrackOrderContent: React.FC = () => {
  const t = useTranslations("trackOrder");
  const tStatus = useTranslations("orderStatus");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const isArabic = locale === "ar";

  const [orderNumber, setOrderNumber] = React.useState(
    searchParams.get("order") || ""
  );
  const [order, setOrder] = React.useState<Order | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [hasSearched, setHasSearched] = React.useState(false);

  const statusSteps = [
    { status: "PENDING", label: t("steps.placed"), icon: Clock },
    { status: "CONFIRMED", label: t("steps.confirmed"), icon: CheckCircle2 },
    { status: "PROCESSING", label: t("steps.processing"), icon: Package },
    { status: "SHIPPED", label: t("steps.shipped"), icon: Truck },
    { status: "DELIVERED", label: t("steps.delivered"), icon: CheckCircle2 },
  ];

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!orderNumber.trim()) {
      setError(t("enterOrderNumber"));
      return;
    }

    setIsLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const response = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber.trim())}`
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || t("orderNotFound"));
      }

      setOrder(data.order);
    } catch (err: any) {
      setError(err.message || t("orderNotFound"));
      setOrder(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-search if order number is in URL
  React.useEffect(() => {
    if (searchParams.get("order") && !hasSearched) {
      handleSearch();
    }
  }, [searchParams]);

  const currentStatusIndex = order ? statusOrder.indexOf(order.status) : -1;
  const isCancelled = order?.status === "CANCELLED";

  return (
    <div className="min-h-screen pt-24 pb-16">
      {/* Hero */}
      <div className="bg-champagne-light py-12 md:py-16 text-center">
        <div className="container-luxury">
          <Package className="w-12 h-12 text-gold mx-auto mb-4" />
          <h1 className="font-heading text-h1 mb-2">{t("title")}</h1>
          <p className="text-gray-600 max-w-md mx-auto">{t("subtitle")}</p>
        </div>
      </div>

      <div className="container-luxury py-12">
        {/* Search Form */}
        <div className="max-w-xl mx-auto mb-12">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder={t("placeholder")}
                className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-colors text-lg"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              disabled={isLoading}
              className="px-8"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                t("search")
              )}
            </Button>
          </form>
          <p className="text-sm text-gray-500 mt-3 text-center">
            {t("hint")}
          </p>
        </div>

        {/* Error State */}
        {error && hasSearched && (
          <div className="max-w-xl mx-auto mb-8">
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Order Details */}
        {order && (
          <div className="max-w-3xl mx-auto space-y-8">
            {/* Order Header */}
            <div className="text-center">
              <h2 className="font-heading text-2xl mb-2">
                {t("orderNumber", { number: order.orderNumber })}
              </h2>
              <p className="text-gray-500 mb-4">
                {t("placedOn", {
                  date: format(
                    new Date(order.createdAt),
                    "MMMM d, yyyy",
                    isArabic ? { locale: ar } : undefined
                  ),
                })}
              </p>
              <a
                href={`/api/orders/${order.orderNumber}/invoice`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold text-white hover:bg-gold-dark transition-all duration-300 text-sm font-medium shadow-sm hover:shadow-md"
              >
                <Download className="w-4 h-4" />
                {t("downloadInvoice")}
              </a>
            </div>

            {/* Status Timeline */}
            {!isCancelled ? (
              <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-2xl p-6 md:p-8">
                <h3 className="font-medium text-lg mb-6 text-center">
                  {t("currentStatus")}:{" "}
                  <span className="text-gold">
                    {tStatus(order.status.toLowerCase() as any)}
                  </span>
                </h3>

                {/* Desktop Timeline */}
                <div className="hidden md:block">
                  <div className="relative">
                    <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200 rounded-full" />
                    <div
                      className="absolute top-5 left-0 h-1 bg-gradient-to-r from-gold to-gold/80 rounded-full transition-all duration-500"
                      style={{
                        width: `${(currentStatusIndex / (statusSteps.length - 1)) * 100}%`,
                      }}
                    />
                    <div className="relative flex justify-between">
                      {statusSteps.map((step, index) => {
                        const isCompleted = currentStatusIndex >= index;
                        const isCurrent = currentStatusIndex === index;
                        const StepIcon = step.icon;

                        return (
                          <div key={step.status} className="flex flex-col items-center">
                            <div
                              className={cn(
                                "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 relative z-10",
                                isCompleted
                                  ? "bg-gradient-to-br from-gold to-gold/80 text-white shadow-lg shadow-gold/25"
                                  : "bg-white border-2 border-gray-200 text-gray-400",
                                isCurrent && "ring-4 ring-gold/20"
                              )}
                            >
                              <StepIcon className="w-5 h-5" />
                            </div>
                            <p
                              className={cn(
                                "text-sm mt-3 text-center font-medium transition-colors",
                                isCompleted ? "text-gray-900" : "text-gray-400"
                              )}
                            >
                              {step.label}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Mobile Timeline */}
                <div className="md:hidden space-y-4">
                  {statusSteps.map((step, index) => {
                    const isCompleted = currentStatusIndex >= index;
                    const isCurrent = currentStatusIndex === index;
                    const StepIcon = step.icon;

                    return (
                      <div key={step.status} className="flex items-center gap-4">
                        <div className="relative">
                          <div
                            className={cn(
                              "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                              isCompleted
                                ? "bg-gradient-to-br from-gold to-gold/80 text-white"
                                : "bg-white border-2 border-gray-200 text-gray-400",
                              isCurrent && "ring-4 ring-gold/20"
                            )}
                          >
                            <StepIcon className="w-5 h-5" />
                          </div>
                          {index < statusSteps.length - 1 && (
                            <div
                              className={cn(
                                "absolute left-1/2 top-10 w-0.5 h-8 -translate-x-1/2",
                                currentStatusIndex > index ? "bg-gold" : "bg-gray-200"
                              )}
                            />
                          )}
                        </div>
                        <p
                          className={cn(
                            "font-medium",
                            isCompleted ? "text-gray-900" : "text-gray-400"
                          )}
                        >
                          {step.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-6 bg-red-50 border border-red-200 rounded-2xl flex items-center justify-center gap-3">
                <XCircle className="w-6 h-6 text-red-600" />
                <p className="text-red-700 font-medium text-lg">
                  {t("orderCancelled")}
                </p>
              </div>
            )}

            {/* Order Items */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-gold" />
                <h3 className="font-medium text-lg">{t("items")}</h3>
              </div>
              <div className="divide-y divide-gray-100">
                {order.items.map((item) => (
                  <div key={item.id} className="p-5 flex gap-4">
                    <div className="w-16 h-20 bg-gray-50 rounded-lg flex-shrink-0 overflow-hidden relative">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-6 h-6 text-gray-300" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{item.name}</p>
                      <div className="flex gap-4 mt-1 text-sm text-gray-500">
                        {item.size && <span>{t("size", { size: item.size })}</span>}
                        <span>{t("qty", { qty: item.quantity })}</span>
                      </div>
                    </div>
                    <p className="font-medium">
                      {formatPrice(Number(item.price) * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping & Summary */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Shipping */}
              <div className="bg-white rounded-2xl border border-gray-200 p-5">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-5 h-5 text-gold" />
                  <h3 className="font-medium text-lg">{t("shippingTo")}</h3>
                </div>
                <div className="text-gray-600">
                  <p className="font-medium text-gray-900">{order.shippingName}</p>
                  <p>{order.shippingCity}, {order.shippingGov}</p>
                </div>
              </div>

              {/* Summary */}
              <div className="bg-gray-900 rounded-2xl p-5 text-white">
                <h3 className="font-medium text-lg mb-4">{t("summary")}</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-300">
                    <span>{t("subtotal")}</span>
                    <span>{formatPrice(Number(order.subtotal))}</span>
                  </div>
                  {Number(order.discountAmount) > 0 && (
                    <div className="flex justify-between text-green-400">
                      <span>{t("discount")}</span>
                      <span>-{formatPrice(Number(order.discountAmount))}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-300">
                    <span>{t("shipping")}</span>
                    <span>
                      {Number(order.shippingFee) === 0
                        ? t("free")
                        : formatPrice(Number(order.shippingFee))}
                    </span>
                  </div>
                  <div className="flex justify-between font-medium text-lg pt-2 border-t border-gray-700">
                    <span>{t("total")}</span>
                    <span className="text-gold">{formatPrice(Number(order.total))}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!order && !error && !isLoading && hasSearched && (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">{t("noResults")}</p>
          </div>
        )}
      </div>
    </div>
  );
};
