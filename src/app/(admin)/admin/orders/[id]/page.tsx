import { notFound } from "next/navigation";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { ArrowLeft, User, MapPin, CreditCard, Package } from "lucide-react";
import { OrderStatusUpdate } from "./status-update";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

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

  return (
    <div className="max-w-4xl">
      <Link
        href="/admin/orders"
        className="inline-flex items-center text-sm text-gray-600 hover:text-black transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Orders
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-heading">{order.orderNumber}</h1>
          <p className="text-gray-500 mt-1">
            Placed on {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <OrderStatusUpdate
          orderId={order.id}
          currentStatus={order.status}
          currentPaymentStatus={order.paymentStatus}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Order Items */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-6">
              <Package className="w-5 h-5 text-gold" />
              <h2 className="text-lg font-medium">Order Items</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="w-16 h-16 bg-gray-100 flex-shrink-0">
                    {item.product.images[0]?.url && (
                      <img
                        src={item.product.images[0].url}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{item.name}</p>
                    {item.size && (
                      <p className="text-sm text-gray-500">Size: {item.size}</p>
                    )}
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      {formatPrice(Number(item.price) * item.quantity)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatPrice(Number(item.price))} each
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Notes */}
          {order.notes && (
            <section className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-medium mb-4">Order Notes</h2>
              <p className="text-gray-600">{order.notes}</p>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Summary */}
          <section className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-medium mb-4">Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span>{formatPrice(Number(order.subtotal))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span>
                  {Number(order.shippingFee) === 0
                    ? "Free"
                    : formatPrice(Number(order.shippingFee))}
                </span>
              </div>
              <div className="flex justify-between font-medium text-base border-t border-gray-100 pt-3">
                <span>Total</span>
                <span>{formatPrice(Number(order.total))}</span>
              </div>
            </div>
          </section>

          {/* Customer */}
          <section className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <User className="w-5 h-5 text-gold" />
              <h2 className="text-lg font-medium">Customer</h2>
            </div>
            <div className="space-y-2 text-sm">
              <p className="font-medium">{order.shippingName}</p>
              {order.user?.email && (
                <p className="text-gray-600">{order.user.email}</p>
              )}
              <p className="text-gray-600">{order.shippingPhone}</p>
            </div>
          </section>

          {/* Shipping Address */}
          <section className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-gold" />
              <h2 className="text-lg font-medium">Shipping Address</h2>
            </div>
            <div className="text-sm text-gray-600">
              <p>{order.shippingName}</p>
              <p>{order.shippingStreet}</p>
              <p>
                {order.shippingCity}, {order.shippingGov}
              </p>
            </div>
          </section>

          {/* Payment */}
          <section className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="w-5 h-5 text-gold" />
              <h2 className="text-lg font-medium">Payment</h2>
            </div>
            <div className="space-y-2 text-sm">
              <p>
                <span className="text-gray-600">Method: </span>
                {order.paymentMethod.replace("_", " ")}
              </p>
              <p>
                <span className="text-gray-600">Status: </span>
                <span
                  className={`inline-block px-2 py-0.5 text-xs rounded ml-1 ${
                    order.paymentStatus === "PAID"
                      ? "bg-green-100 text-green-800"
                      : order.paymentStatus === "FAILED"
                        ? "bg-red-100 text-red-800"
                        : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {order.paymentStatus}
                </span>
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
