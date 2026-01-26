export const dynamic = "force-dynamic";

import Link from "next/link";
import prisma from "@/lib/prisma";
import { format } from "date-fns";
import { formatPrice } from "@/lib/utils";
import { formatDiscount } from "@/lib/coupon-utils";
import {
  Plus,
  Ticket,
  Edit,
  BarChart3,
  Check,
  X,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeleteCouponButton } from "./delete-button";

async function getCoupons() {
  const [coupons, stats] = await Promise.all([
    prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: {
            usages: true,
            abandonedCarts: true,
          },
        },
      },
    }),
    prisma.couponUsage.aggregate({
      _sum: { discount: true },
      _count: true,
    }),
  ]);

  const activeCoupons = coupons.filter((c) => c.isActive).length;

  return {
    coupons,
    stats: {
      total: coupons.length,
      active: activeCoupons,
      totalUsages: stats._count,
      totalDiscount: Number(stats._sum.discount || 0),
    },
  };
}

function getStatusBadge(coupon: {
  isActive: boolean;
  startDate: Date;
  endDate: Date | null;
}) {
  const now = new Date();

  if (!coupon.isActive) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-700 rounded">
        <X className="w-3 h-3" />
        Inactive
      </span>
    );
  }

  if (coupon.startDate > now) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-yellow-100 text-yellow-700 rounded">
        Scheduled
      </span>
    );
  }

  if (coupon.endDate && coupon.endDate < now) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-red-100 text-red-700 rounded">
        Expired
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded">
      <Check className="w-3 h-3" />
      Active
    </span>
  );
}

export default async function CouponsPage() {
  const { coupons, stats } = await getCoupons();

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-heading">Coupons</h1>
          <p className="text-gray-500 mt-1">
            Manage discount coupons ({coupons.length} coupons)
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/coupons/new">
            <Plus className="w-4 h-4 mr-2" />
            Create Coupon
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-gray-600 mb-2">
            <Ticket className="w-5 h-5" />
            <span className="text-sm font-medium">Total Coupons</span>
          </div>
          <p className="text-2xl font-bold">{stats.total}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-green-600 mb-2">
            <Check className="w-5 h-5" />
            <span className="text-sm font-medium">Active</span>
          </div>
          <p className="text-2xl font-bold">{stats.active}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-blue-600 mb-2">
            <BarChart3 className="w-5 h-5" />
            <span className="text-sm font-medium">Total Uses</span>
          </div>
          <p className="text-2xl font-bold">{stats.totalUsages}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-gold mb-2">
            <Ticket className="w-5 h-5" />
            <span className="text-sm font-medium">Discount Given</span>
          </div>
          <p className="text-2xl font-bold">{formatPrice(stats.totalDiscount)}</p>
        </div>
      </div>

      {/* Coupons Table */}
      {coupons.length > 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Coupon
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Discount
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Usage
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Validity
                </th>
                <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gold/10 rounded-lg flex items-center justify-center">
                        <Ticket className="w-5 h-5 text-gold" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <code className="font-mono font-medium text-sm bg-gray-100 px-2 py-0.5 rounded">
                            {coupon.code}
                          </code>
                          {coupon.isRecoveryOnly && (
                            <span title="Recovery only">
                              <Lock className="w-3 h-3 text-gray-400" />
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mt-0.5">
                          {coupon.name}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-medium text-gold">
                      {formatDiscount(
                        coupon.discountType,
                        Number(coupon.discountValue)
                      )}
                    </span>
                    <p className="text-xs text-gray-500 capitalize">
                      {coupon.scope.toLowerCase()} scope
                    </p>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className="font-medium">{coupon.usageCount}</span>
                    {coupon.maxUsageTotal && (
                      <span className="text-gray-500">
                        {" "}
                        / {coupon.maxUsageTotal}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">{getStatusBadge(coupon)}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    <div>
                      {format(new Date(coupon.startDate), "MMM d, yyyy")}
                    </div>
                    {coupon.endDate && (
                      <div className="text-xs text-gray-400">
                        to {format(new Date(coupon.endDate), "MMM d, yyyy")}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/coupons/${coupon.id}`}
                        className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <DeleteCouponButton
                        couponId={coupon.id}
                        couponCode={coupon.code}
                        usageCount={coupon._count.usages}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <Ticket className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No coupons yet</h3>
          <p className="text-gray-500 mb-6">
            Create coupons to offer discounts to your customers.
          </p>
          <Button asChild>
            <Link href="/admin/coupons/new">
              <Plus className="w-4 h-4 mr-2" />
              Create Coupon
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
