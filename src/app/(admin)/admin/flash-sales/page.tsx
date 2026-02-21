export const dynamic = "force-dynamic";

import Link from "next/link";
import prisma from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { format } from "date-fns";
import { Plus, Zap, Edit, Calendar, Clock, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeleteFlashSaleButton } from "./delete-button";

type FlashSaleStatus = "active" | "scheduled" | "expired" | "inactive";

function getFlashSaleStatus(
  isActive: boolean,
  startDate: Date,
  endDate: Date
): FlashSaleStatus {
  const now = new Date();
  if (!isActive) return "inactive";
  if (now < startDate) return "scheduled";
  if (now > endDate) return "expired";
  return "active";
}

function getStatusBadge(status: FlashSaleStatus) {
  switch (status) {
    case "active":
      return (
        <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
          Active
        </span>
      );
    case "scheduled":
      return (
        <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
          Scheduled
        </span>
      );
    case "expired":
      return (
        <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded">
          Expired
        </span>
      );
    case "inactive":
      return (
        <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded">
          Inactive
        </span>
      );
  }
}

async function getFlashSales() {
  return prisma.flashSale.findMany({
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    include: {
      _count: {
        select: {
          products: true,
        },
      },
    },
  });
}

async function getStats() {
  const now = new Date();
  const [total, active, scheduled, expired] = await Promise.all([
    prisma.flashSale.count(),
    prisma.flashSale.count({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
    }),
    prisma.flashSale.count({
      where: {
        isActive: true,
        startDate: { gt: now },
      },
    }),
    prisma.flashSale.count({
      where: {
        endDate: { lt: now },
      },
    }),
  ]);

  return { total, active, scheduled, expired };
}

export default async function FlashSalesPage() {
  const [flashSales, stats] = await Promise.all([getFlashSales(), getStats()]);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-heading">Flash Sales</h1>
          <p className="text-gray-500 mt-1">
            Manage time-limited flash sales ({stats.total} total)
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/flash-sales/new">
            <Plus className="w-4 h-4 mr-2" />
            Create Flash Sale
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Total</p>
          <p className="text-2xl font-bold">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-green-600">Active Now</p>
          <p className="text-2xl font-bold text-green-600">{stats.active}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-blue-600">Scheduled</p>
          <p className="text-2xl font-bold text-blue-600">{stats.scheduled}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Expired</p>
          <p className="text-2xl font-bold text-gray-500">{stats.expired}</p>
        </div>
      </div>

      {/* Flash Sales Table */}
      {flashSales.length > 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Flash Sale
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Discount
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Period
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Products
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {flashSales.map((flashSale) => {
                const status = getFlashSaleStatus(
                  flashSale.isActive,
                  flashSale.startDate,
                  flashSale.endDate
                );

                return (
                  <tr key={flashSale.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Zap className="w-5 h-5 text-red-600" />
                        </div>
                        <div>
                          <p className="font-medium">{flashSale.name}</p>
                          <p className="text-sm text-gray-500 truncate max-w-xs">
                            {flashSale.title}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-red-500" />
                        <span className="font-medium text-red-600">
                          {flashSale.discountType === "PERCENTAGE"
                            ? `${flashSale.discountValue}%`
                            : formatPrice(Number(flashSale.discountValue))}
                        </span>
                        <span className="text-xs text-gray-500">
                          {flashSale.discountType === "PERCENTAGE"
                            ? "off"
                            : "off"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <div className="flex items-center gap-1 text-gray-600">
                          <Calendar className="w-3 h-3" />
                          {format(flashSale.startDate, "MMM d, HH:mm")}
                        </div>
                        <div className="flex items-center gap-1 text-gray-500">
                          <Clock className="w-3 h-3" />
                          {format(flashSale.endDate, "MMM d, HH:mm")}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {flashSale._count.products} products
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(status)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/flash-sales/${flashSale.id}`}
                          className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <DeleteFlashSaleButton
                          flashSaleId={flashSale.id}
                          flashSaleName={flashSale.name}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <Zap className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No flash sales yet</h3>
          <p className="text-gray-500 mb-6">
            Create your first flash sale to offer time-limited discounts.
          </p>
          <Button asChild>
            <Link href="/admin/flash-sales/new">
              <Plus className="w-4 h-4 mr-2" />
              Create Flash Sale
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
