import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { format } from "date-fns";
import {
  ArrowLeft,
  Package,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";

const statusSteps = [
  { status: "PENDING", label: "Order Placed", icon: Clock },
  { status: "CONFIRMED", label: "Confirmed", icon: CheckCircle },
  { status: "PROCESSING", label: "Processing", icon: Package },
  { status: "SHIPPED", label: "Shipped", icon: Truck },
  { status: "DELIVERED", label: "Delivered", icon: CheckCircle },
];

const statusOrder = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const { id } = await params;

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

  return (
    <div>
      <Link
        href="/account/orders"
        className="inline-flex items-center text-sm text-gray-600 hover:text-black transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Orders
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="font-heading text-2xl">Order #{order.orderNumber}</h2>
          <p className="text-gray-500">
            Placed on {format(new Date(order.createdAt), "MMMM d, yyyy")}
          </p>
        </div>
        {isCancelled && (
          <span className="px-3 py-1.5 bg-red-100 text-red-800 text-sm font-medium rounded flex items-center gap-2">
            <XCircle className="w-4 h-4" />
            Cancelled
          </span>
        )}
      </div>

      {/* Status Timeline */}
      {!isCancelled && (
        <div className="mb-8 p-6 bg-gray-50">
          <h3 className="font-medium mb-6">Order Status</h3>
          <div className="flex items-center justify-between">
            {statusSteps.map((step, index) => {
              const isCompleted = currentStatusIndex >= index;
              const isCurrent = currentStatusIndex === index;

              return (
                <div key={step.status} className="flex flex-col items-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      isCompleted
                        ? "bg-black text-white"
                        : "bg-gray-200 text-gray-400"
                    } ${isCurrent ? "ring-2 ring-gold ring-offset-2" : ""}`}
                  >
                    <step.icon className="w-5 h-5" />
                  </div>
                  <p
                    className={`text-xs mt-2 text-center ${
                      isCompleted ? "text-black font-medium" : "text-gray-400"
                    }`}
                  >
                    {step.label}
                  </p>
                  {index < statusSteps.length - 1 && (
                    <div
                      className={`absolute h-0.5 w-full -translate-y-5 ${
                        currentStatusIndex > index ? "bg-black" : "bg-gray-200"
                      }`}
                      style={{ left: "50%", width: "100%" }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Order Items */}
      <div className="mb-8">
        <h3 className="font-medium mb-4">Items</h3>
        <div className="space-y-4">
          {order.items.map((item) => (
            <div key={item.id} className="flex gap-4 p-4 border border-gray-100">
              <div className="w-20 h-24 bg-gray-100 relative flex-shrink-0">
                {item.image && (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <Link
                  href={`/product/${item.product?.slug || "#"}`}
                  className="font-medium hover:text-gold transition-colors"
                >
                  {item.name}
                </Link>
                {item.size && (
                  <p className="text-sm text-gray-500">Size: {item.size}</p>
                )}
                <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
              </div>
              <p className="font-medium">
                {formatPrice(Number(item.price) * item.quantity)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Order Summary */}
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h3 className="font-medium mb-4">Shipping Address</h3>
          <div className="p-4 bg-gray-50 text-sm">
            <p className="font-medium">{order.shippingName}</p>
            <p className="text-gray-600">{order.shippingPhone}</p>
            <p className="text-gray-600 mt-2">
              {order.shippingStreet}
              <br />
              {order.shippingCity}, {order.shippingGov}
            </p>
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-4">Order Summary</h3>
          <div className="p-4 bg-gray-50 text-sm space-y-2">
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
            <div className="flex justify-between pt-2 border-t border-gray-200 font-medium">
              <span>Total</span>
              <span>{formatPrice(Number(order.total))}</span>
            </div>
          </div>
        </div>
      </div>

      {order.notes && (
        <div className="mt-8">
          <h3 className="font-medium mb-4">Order Notes</h3>
          <p className="text-gray-600 text-sm p-4 bg-gray-50">{order.notes}</p>
        </div>
      )}
    </div>
  );
}
