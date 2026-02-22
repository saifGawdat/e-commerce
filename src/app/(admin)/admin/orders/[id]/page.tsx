import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import prisma from "@/lib/prisma";
import { formatPrice, cn } from "@/lib/utils";
import { format } from "date-fns";
import {
  ArrowLeft,
  User,
  MapPin,
  CreditCard,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  MessageCircle,
  Banknote,
  Phone,
  Mail,
  Calendar,
  Hash,
  FileText,
  ShoppingBag,
  AlertCircle,
  Download,
} from "lucide-react";
import { OrderStatusUpdate } from "./status-update";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

const statusConfig: Record<string, { color: string; bgColor: string; borderColor: string; icon: any }> = {
  PENDING: { color: "text-yellow-700", bgColor: "bg-yellow-50", borderColor: "border-yellow-200", icon: Clock },
  CONFIRMED: { color: "text-blue-700", bgColor: "bg-blue-50", borderColor: "border-blue-200", icon: CheckCircle2 },
  PROCESSING: { color: "text-purple-700", bgColor: "bg-purple-50", borderColor: "border-purple-200", icon: Package },
  SHIPPED: { color: "text-indigo-700", bgColor: "bg-indigo-50", borderColor: "border-indigo-200", icon: Truck },
  DELIVERED: { color: "text-green-700", bgColor: "bg-green-50", borderColor: "border-green-200", icon: CheckCircle2 },
  CANCELLED: { color: "text-red-700", bgColor: "bg-red-50", borderColor: "border-red-200", icon: XCircle },
};

const paymentStatusConfig: Record<string, { color: string; bgColor: string; borderColor: string }> = {
  PENDING: { color: "text-yellow-700", bgColor: "bg-yellow-50", borderColor: "border-yellow-200" },
  PAID: { color: "text-green-700", bgColor: "bg-green-50", borderColor: "border-green-200" },
  FAILED: { color: "text-red-700", bgColor: "bg-red-50", borderColor: "border-red-200" },
  REFUNDED: { color: "text-blue-700", bgColor: "bg-blue-50", borderColor: "border-blue-200" },
};

const statusOrder = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

async function getOrder(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: { take: 1 },
            },
          },
        },
      },
      user: {
        select: { name: true, email: true, phone: true },
      },
    },
  });
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = await params;
  const order = await getOrder(id);

  if (!order) {
    notFound();
  }

  const currentStatusIndex = statusOrder.indexOf(order.status);
  const isCancelled = order.status === "CANCELLED";
  const statusInfo = statusConfig[order.status] || statusConfig.PENDING;
  const paymentInfo = paymentStatusConfig[order.paymentStatus] || paymentStatusConfig.PENDING;
  const StatusIcon = statusInfo.icon;

  const getPaymentMethodDisplay = (method: string) => {
    switch (method) {
      case "WHATSAPP":
        return { label: "WhatsApp", icon: MessageCircle };
      case "CASH_ON_DELIVERY":
        return { label: "Cash on Delivery", icon: Banknote };
      case "PAYMOB":
        return { label: "Online Payment", icon: CreditCard };
      default:
        return { label: method, icon: CreditCard };
    }
  };

  const paymentMethod = getPaymentMethodDisplay(order.paymentMethod);
  const PaymentIcon = paymentMethod.icon;

  return (
    <div className="space-y-6">
      {/* Back Link */}
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-black transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Orders
      </Link>

      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Order Info */}
          <div className="flex items-start gap-4">
            <div className={cn(
              "w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0",
              statusInfo.bgColor
            )}>
              <StatusIcon className={cn("w-7 h-7", statusInfo.color)} />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
                <span className={cn(
                  "px-3 py-1 text-sm font-medium rounded-full border",
                  statusInfo.bgColor,
                  statusInfo.color,
                  statusInfo.borderColor
                )}>
                  {order.status}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  {format(new Date(order.createdAt), "MMM d, yyyy 'at' h:mm a")}
                </span>
                <span className="flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4" />
                  {order.items.length} item{order.items.length > 1 ? "s" : ""}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={`/api/orders/${order.orderNumber}/invoice`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gold text-white hover:bg-gold-dark transition-all duration-300 text-sm font-medium shadow-sm hover:shadow-md"
            >
              <Download className="w-4 h-4" />
              Download Invoice
            </a>
            <OrderStatusUpdate
              orderId={order.id}
              currentStatus={order.status}
              currentPaymentStatus={order.paymentStatus}
            />
          </div>
        </div>

        {/* Order Progress */}
        {!isCancelled && (
          <div className="mt-8 pt-6 border-t border-gray-100">
            <div className="relative">
              {/* Progress Line Background */}
              <div className="absolute top-5 left-0 right-0 h-1 bg-gray-100 rounded-full" />

              {/* Progress Line Fill */}
              <div
                className="absolute top-5 left-0 h-1 bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-500"
                style={{
                  width: `${(currentStatusIndex / (statusOrder.length - 1)) * 100}%`
                }}
              />

              {/* Steps */}
              <div className="relative flex justify-between">
                {statusOrder.map((status, index) => {
                  const isCompleted = currentStatusIndex >= index;
                  const isCurrent = currentStatusIndex === index;
                  const config = statusConfig[status];
                  const Icon = config.icon;

                  return (
                    <div key={status} className="flex flex-col items-center">
                      <div
                        className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 relative z-10",
                          isCompleted
                            ? "bg-green-500 text-white shadow-lg shadow-green-500/25"
                            : "bg-white border-2 border-gray-200 text-gray-400"
                        )}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <p
                        className={cn(
                          "text-xs mt-2 font-medium hidden sm:block",
                          isCompleted ? "text-gray-900" : "text-gray-400"
                        )}
                      >
                        {status.charAt(0) + status.slice(1).toLowerCase()}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Cancelled Warning */}
        {isCancelled && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-red-700 text-sm font-medium">This order has been cancelled</p>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-lg flex items-center gap-2">
                <Package className="w-5 h-5 text-gold" />
                Order Items
              </h2>
              <span className="text-sm text-gray-500">
                {order.items.length} item{order.items.length > 1 ? "s" : ""}
              </span>
            </div>

            <div className="divide-y divide-gray-100">
              {order.items.map((item) => (
                <div key={item.id} className="p-5 flex gap-4">
                  <div className="w-20 h-20 bg-gray-50 rounded-xl flex-shrink-0 overflow-hidden relative">
                    {item.product.images[0]?.url ? (
                      <Image
                        src={item.product.images[0].url}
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
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/admin/products/${item.productId}`}
                      className="font-medium hover:text-gold transition-colors line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-gray-500">
                      {item.size && <span>Size: {item.size}</span>}
                      <span>Qty: {item.quantity}</span>
                      <span>{formatPrice(Number(item.price))} each</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-lg">
                      {formatPrice(Number(item.price) * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Totals */}
            <div className="p-5 bg-gray-50 border-t border-gray-100">
              <div className="space-y-2 max-w-xs ml-auto">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span>{formatPrice(Number(order.subtotal))}</span>
                </div>
                {Number(order.discountAmount) > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Discount</span>
                    <span>-{formatPrice(Number(order.discountAmount))}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Shipping</span>
                  <span>
                    {Number(order.shippingFee) === 0 ? (
                      <span className="text-green-600">Free</span>
                    ) : (
                      formatPrice(Number(order.shippingFee))
                    )}
                  </span>
                </div>
                <div className="flex justify-between font-semibold text-lg pt-2 border-t border-gray-200">
                  <span>Total</span>
                  <span className="text-gold">{formatPrice(Number(order.total))}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Order Notes */}
          {order.notes && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
              <h2 className="font-semibold text-lg mb-3 flex items-center gap-2 text-amber-800">
                <FileText className="w-5 h-5" />
                Order Notes
              </h2>
              <p className="text-amber-700">{order.notes}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer Info */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-gold" />
              Customer
            </h2>
            <div className="space-y-3">
              <p className="font-medium text-lg">{order.shippingName}</p>
              {order.user?.email && (
                <a
                  href={`mailto:${order.user.email}`}
                  className="flex items-center gap-2 text-sm text-gray-600 hover:text-gold transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  {order.user.email}
                </a>
              )}
              <a
                href={`tel:${order.shippingPhone}`}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-gold transition-colors"
              >
                <Phone className="w-4 h-4" />
                {order.shippingPhone}
              </a>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-gold" />
              Shipping Address
            </h2>
            <div className="text-gray-600 space-y-1">
              <p className="font-medium text-gray-900">{order.shippingName}</p>
              <p>{order.shippingStreet}</p>
              <p>{order.shippingCity}, {order.shippingGov}</p>
            </div>
          </div>

          {/* Payment Info */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-gold" />
              Payment
            </h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                  <PaymentIcon className="w-5 h-5 text-gray-600" />
                </div>
                <span className="font-medium">{paymentMethod.label}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500 text-sm">Status</span>
                <span className={cn(
                  "px-3 py-1 text-sm font-medium rounded-full border",
                  paymentInfo.bgColor,
                  paymentInfo.color,
                  paymentInfo.borderColor
                )}>
                  {order.paymentStatus}
                </span>
              </div>
              {order.couponCode && (
                <div className="pt-3 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 text-sm">Coupon Used</span>
                    <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
                      {order.couponCode}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Order Meta */}
          <div className="bg-gray-50 rounded-2xl border border-gray-200 p-5">
            <h2 className="font-semibold text-sm text-gray-500 uppercase tracking-wider mb-3">
              Order Details
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-500 flex items-center gap-2">
                  <Hash className="w-4 h-4" />
                  Order ID
                </span>
                <span className="font-mono text-xs">{order.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Created
                </span>
                <span>{format(new Date(order.createdAt), "MMM d, yyyy")}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Updated
                </span>
                <span>{format(new Date(order.updatedAt), "MMM d, yyyy")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
