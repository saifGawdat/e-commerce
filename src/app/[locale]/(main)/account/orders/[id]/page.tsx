import { notFound } from "next/navigation";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, cn } from "@/lib/utils";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import {
  ArrowLeft,
  ArrowRight,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  CreditCard,
  MapPin,
  FileText,
  ShoppingBag,
  MessageCircle,
  Banknote,
  Download,
} from "lucide-react";

interface OrderDetailPageProps {
  params: Promise<{ id: string; locale: string }>;
}

const statusOrder = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { id, locale } = await params;
  setRequestLocale(locale);

  const session = await auth();
  const t = await getTranslations("account.orders");
  const tStatus = await getTranslations("orderStatus");

  const isArabic = locale === "ar";
  const BackArrow = isArabic ? ArrowRight : ArrowLeft;

  const order = await prisma.order.findFirst({
    where: {
      id,
      userId: session?.user?.id,
    },
    include: {
      items: {
        include: {
          product: {
            select: {
              slug: true,
              images: { take: 1 },
            },
          },
        },
      },
    },
  });

  if (!order) {
    notFound();
  }

  const currentStatusIndex = statusOrder.indexOf(order.status);
  const isCancelled = order.status === "CANCELLED";

  const statusSteps = [
    { status: "PENDING", label: t("statusSteps.placed"), icon: Clock },
    { status: "CONFIRMED", label: t("statusSteps.confirmed"), icon: CheckCircle2 },
    { status: "PROCESSING", label: t("statusSteps.processing"), icon: Package },
    { status: "SHIPPED", label: t("statusSteps.shipped"), icon: Truck },
    { status: "DELIVERED", label: t("statusSteps.delivered"), icon: CheckCircle2 },
  ];

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case "WHATSAPP":
        return t("whatsapp");
      case "CASH_ON_DELIVERY":
        return t("cashOnDelivery");
      case "PAYMOB":
        return t("paymob");
      default:
        return method;
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case "WHATSAPP":
        return MessageCircle;
      case "CASH_ON_DELIVERY":
        return Banknote;
      case "PAYMOB":
        return CreditCard;
      default:
        return CreditCard;
    }
  };

  const getPaymentStatusLabel = (status: string) => {
    switch (status) {
      case "PAID":
        return t("paid");
      case "PENDING":
        return t("unpaid");
      case "FAILED":
        return t("failed");
      case "REFUNDED":
        return t("refunded");
      default:
        return status;
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "PAID":
        return "bg-green-50 text-green-700 border-green-200";
      case "PENDING":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case "FAILED":
        return "bg-red-50 text-red-700 border-red-200";
      case "REFUNDED":
        return "bg-blue-50 text-blue-700 border-blue-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const PaymentIcon = getPaymentMethodIcon(order.paymentMethod);
  const formattedDate = format(
    new Date(order.createdAt),
    "MMMM d, yyyy",
    isArabic ? { locale: ar } : undefined
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-black transition-colors mb-4"
        >
          <BackArrow className="w-4 h-4" />
          {t("backToOrders")}
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl md:text-3xl mb-1">
              {t("orderNumber", { number: order.orderNumber })}
            </h1>
            <p className="text-gray-500 text-sm">
              {t("placedOn", { date: formattedDate })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`/api/orders/${order.orderNumber}/invoice`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold text-black hover:bg-gold-dark transition-all duration-300 text-sm font-medium shadow-sm hover:shadow-md"
            >
              <Download className="w-4 h-4" />
              {t("downloadInvoice")}
            </a>

            {isCancelled && (
              <div className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                <XCircle className="w-5 h-5" />
                <span className="font-medium">{tStatus("cancelled")}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status Timeline */}
      {!isCancelled && (
        <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-2xl p-6 md:p-8">
          <h2 className="font-medium text-lg mb-6 flex items-center gap-2">
            <Package className="w-5 h-5 text-gold" />
            {t("orderStatus")}
          </h2>

          {/* Desktop Timeline */}
          <div className="hidden md:block">
            <div className="relative">
              {/* Progress Line Background */}
              <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200 rounded-full" />

              {/* Progress Line Fill */}
              <div
                className="absolute top-5 left-0 h-1 bg-gradient-to-r from-gold to-gold/80 rounded-full transition-all duration-500"
                style={{
                  width: `${(currentStatusIndex / (statusSteps.length - 1)) * 100}%`
                }}
              />

              {/* Steps */}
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
      )}

      {/* Order Items */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="p-4 md:p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-medium text-lg flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-gold" />
            {t("items")}
          </h2>
          <span className="text-sm text-gray-500">
            {t("item", { count: order.items.length })}
          </span>
        </div>

        <div className="divide-y divide-gray-100">
          {order.items.map((item) => (
            <div key={item.id} className="p-4 md:p-6 flex gap-4">
              <div className="w-20 h-24 md:w-24 md:h-28 bg-gray-50 rounded-xl relative flex-shrink-0 overflow-hidden">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="w-8 h-8 text-gray-300" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <Link
                    href={`/product/${item.product?.slug || "#"}`}
                    className="font-medium hover:text-gold transition-colors line-clamp-2"
                  >
                    {item.name}
                  </Link>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-gray-500">
                    {item.size && <span>{t("size", { size: item.size })}</span>}
                    <span>{t("qty", { qty: item.quantity })}</span>
                  </div>
                </div>
                <p className="font-semibold text-lg mt-2">
                  {formatPrice(Number(item.price) * item.quantity)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Info Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Shipping Address */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 md:p-6">
          <h2 className="font-medium text-lg mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-gold" />
            {t("shippingAddress")}
          </h2>
          <div className="space-y-2 text-gray-600">
            <p className="font-medium text-gray-900">{order.shippingName}</p>
            <p>{order.shippingPhone}</p>
            <p className="pt-2">
              {order.shippingStreet}
              <br />
              {order.shippingCity}, {order.shippingGov}
            </p>
          </div>
        </div>

        {/* Payment Info */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 md:p-6">
          <h2 className="font-medium text-lg mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-gold" />
            {t("paymentMethod")}
          </h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <PaymentIcon className="w-5 h-5 text-gray-600" />
              </div>
              <span className="font-medium">{getPaymentMethodLabel(order.paymentMethod)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500">{t("paymentStatus")}</span>
              <span className={cn(
                "px-3 py-1 text-sm font-medium rounded-full border",
                getPaymentStatusColor(order.paymentStatus)
              )}>
                {getPaymentStatusLabel(order.paymentStatus)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 md:p-8 text-white">
        <h2 className="font-medium text-lg mb-6 flex items-center gap-2">
          <FileText className="w-5 h-5 text-gold" />
          {t("orderSummary")}
        </h2>

        <div className="space-y-3">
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

          <div className="pt-4 mt-4 border-t border-gray-700">
            <div className="flex justify-between items-center">
              <span className="text-lg font-medium">{t("total")}</span>
              <span className="text-2xl font-bold text-gold">
                {formatPrice(Number(order.total))}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Order Notes */}
      {order.notes && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 md:p-6">
          <h2 className="font-medium text-lg mb-3 flex items-center gap-2 text-amber-800">
            <FileText className="w-5 h-5" />
            {t("orderNotes")}
          </h2>
          <p className="text-amber-700">{order.notes}</p>
        </div>
      )}
    </div>
  );
}
