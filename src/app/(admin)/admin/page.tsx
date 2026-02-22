export const dynamic = "force-dynamic";

import prisma from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import {
  Package,
  Users,
  DollarSign,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
} from "lucide-react";

async function getStats() {
  const [
    productsCount,
    completedOrders,
    pendingOrders,
    shippedOrders,
    cancelledOrders,
    customersCount,
    recentOrders,
    totalRevenue,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.order.count({ where: { status: "DELIVERED" } }),
    prisma.order.count({
      where: {
        status: { in: ["PENDING", "CONFIRMED", "PROCESSING"] },
      },
    }),
    prisma.order.count({ where: { status: "SHIPPED" } }),
    prisma.order.count({ where: { status: "CANCELLED" } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { items: true },
      where: { status: { not: "CANCELLED" } },
    }),
    prisma.order.aggregate({
      _sum: { total: true },
      where: { paymentStatus: "PAID", status: { not: "CANCELLED" } },
    }),
  ]);

  return {
    productsCount,
    completedOrders,
    pendingOrders,
    shippedOrders,
    cancelledOrders,
    customersCount,
    recentOrders,
    totalRevenue: totalRevenue._sum.total
      ? Number(totalRevenue._sum.total)
      : 0,
  };
}

export default async function AdminDashboard() {
  const stats = await getStats();

  const overviewCards = [
    {
      title: "Total Orders",
      value: stats.completedOrders + stats.pendingOrders + stats.shippedOrders + stats.cancelledOrders,
      icon: Package,
      color: "bg-blue-500",
    },
    {
      title: "Customers",
      value: stats.customersCount.toString(),
      icon: Users,
      color: "bg-purple-500",
    },
    {
      title: "Revenue",
      value: formatPrice(stats.totalRevenue),
      icon: DollarSign,
      color: "bg-gold",
    },
  ];

  const orderStatusCards = [
    {
      title: "Completed",
      value: stats.completedOrders.toString(),
      icon: CheckCircle,
      color: "bg-green-500",
    },
    {
      title: "Pending",
      value: stats.pendingOrders.toString(),
      icon: Clock,
      color: "bg-amber-500",
    },
    {
      title: "Shipped",
      value: stats.shippedOrders.toString(),
      icon: Truck,
      color: "bg-indigo-500",
    },
    {
      title: "Cancelled",
      value: stats.cancelledOrders.toString(),
      icon: XCircle,
      color: "bg-red-500",
    },
  ];

  const StatCard = ({
    stat,
  }: {
    stat: (typeof overviewCards)[0] | (typeof orderStatusCards)[0];
  }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center gap-4">
        <div
          className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}
        >
          <stat.icon className="w-6 h-6 text-white" />
        </div>
        <div>
          <p className="text-sm text-gray-500">{stat.title}</p>
          <p className="text-2xl font-semibold">{stat.value}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {overviewCards.map((stat) => (
          <StatCard key={stat.title} stat={stat} />
        ))}
      </div>

      {/* Order Status Stats */}
      <div>
        <h2 className="text-sm font-medium text-gray-500 mb-4">Order Status</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {orderStatusCards.map((stat) => (
            <StatCard key={stat.title} stat={stat} />
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Orders Alert */}
        {stats.pendingOrders > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-500 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-amber-700">Pending Orders</p>
                <p className="text-2xl font-semibold text-amber-900">
                  {stats.pendingOrders}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium">Recent Orders</h2>
        </div>
        {stats.recentOrders.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {stats.recentOrders.map((order) => (
              <div
                key={order.id}
                className="px-6 py-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium">{order.orderNumber}</p>
                  <p className="text-sm text-gray-500">
                    {order.items.length} item{order.items.length !== 1 && "s"} •{" "}
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatPrice(Number(order.total))}</p>
                  <span
                    className={`inline-block px-2 py-0.5 text-xs rounded ${
                      order.status === "PENDING"
                        ? "bg-yellow-100 text-yellow-800"
                        : order.status === "CONFIRMED"
                          ? "bg-blue-100 text-blue-800"
                          : order.status === "PROCESSING"
                            ? "bg-purple-100 text-purple-800"
                            : order.status === "SHIPPED"
                              ? "bg-indigo-100 text-indigo-800"
                              : order.status === "DELIVERED"
                                ? "bg-green-100 text-green-800"
                                : order.status === "CANCELLED"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-12 text-center text-gray-500">
            No orders yet
          </div>
        )}
      </div>
    </div>
  );
}
