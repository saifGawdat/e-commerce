import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, cn } from "@/lib/utils";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { Package, ChevronRight, ChevronLeft, ShoppingBag } from "lucide-react";

interface OrdersPageProps {
  params: Promise<{ locale: string }>;
}

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-50 text-yellow-700 border-yellow-200",
  CONFIRMED: "bg-blue-50 text-blue-700 border-blue-200",
  PROCESSING: "bg-purple-50 text-purple-700 border-purple-200",
  SHIPPED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  DELIVERED: "bg-green-50 text-green-700 border-green-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
};

export default async function OrdersPage({ params }: OrdersPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const session = await auth();
  const t = await getTranslations("account.orders");
  const tStatus = await getTranslations("orderStatus");

  const isArabic = locale === "ar";
  const Chevron = isArabic ? ChevronLeft : ChevronRight;

  const orders = await prisma.order.findMany({
    where: { userId: session?.user?.id },
    orderBy: { createdAt: "desc" },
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

  if (orders.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-10 h-10 text-gray-300" />
        </div>
        <h2 className="font-heading text-2xl mb-3">{t("noOrders")}</h2>
        <p className="text-gray-500 mb-8 max-w-sm mx-auto">
          {t("noOrders")}
        </p>
        <Link
          href="/shop"
          className="inline-block bg-black text-white px-8 py-3.5 text-sm uppercase tracking-wider hover:bg-gray-800 transition-colors rounded-lg"
        >
          {t("startShopping")}
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-heading text-2xl mb-6">{t("orderHistory")}</h2>

      <div className="space-y-4">
        {orders.map((order) => {
          const formattedDate = format(
            new Date(order.createdAt),
            "MMM d, yyyy",
            isArabic ? { locale: ar } : undefined
          );

          return (
            <Link
              key={order.id}
              href={`/account/orders/${order.id}`}
              className="block bg-white border border-gray-100 rounded-xl p-4 md:p-5 hover:border-gray-300 hover:shadow-sm transition-all group"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-semibold text-lg">
                    {t("orderNumber", { number: order.orderNumber })}
                  </p>
                  <p className="text-sm text-gray-500">{formattedDate}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "px-3 py-1 text-xs font-medium rounded-full border",
                      statusColors[order.status] || "bg-gray-50 text-gray-700 border-gray-200"
                    )}
                  >
                    {tStatus(order.status.toLowerCase() as any)}
                  </span>
                  <Chevron className="w-5 h-5 text-gray-300 group-hover:text-gold transition-colors" />
                </div>
              </div>

              {/* Items Preview */}
              <div className="flex items-center gap-4">
                <div className="flex -space-x-3 rtl:space-x-reverse">
                  {order.items.slice(0, 3).map((item, i) => (
                    <div
                      key={item.id}
                      className="w-12 h-12 rounded-lg border-2 border-white bg-gray-100 overflow-hidden shadow-sm"
                      style={{ zIndex: 3 - i }}
                    >
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          width={48}
                          height={48}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-5 h-5 text-gray-300" />
                        </div>
                      )}
                    </div>
                  ))}
                  {order.items.length > 3 && (
                    <div className="w-12 h-12 rounded-lg border-2 border-white bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-600 shadow-sm">
                      +{order.items.length - 3}
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <p className="text-sm text-gray-500">
                    {t("item", { count: order.items.length })}
                  </p>
                </div>

                <p className="font-semibold text-lg">
                  {formatPrice(Number(order.total))}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
