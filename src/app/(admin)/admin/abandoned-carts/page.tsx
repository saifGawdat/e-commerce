"use client";

import * as React from "react";
import { format } from "date-fns";
import { formatPrice } from "@/lib/utils";
import { formatDiscount } from "@/lib/coupon-utils";
import {
  ShoppingCart,
  Bell,
  CheckCircle,
  Clock,
  XCircle,
  MessageCircle,
  Mail,
  ExternalLink,
  Ticket,
  Plus,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface CouponOption {
  id: string;
  code: string;
  name: string;
  discountType: string;
  discountValue: number;
}

interface AbandonedCart {
  id: string;
  email: string | null;
  phone: string | null;
  items: Array<{
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
  }>;
  totalValue: number;
  status: string;
  recoveryCode: string | null;
  couponId: string | null;
  coupon: CouponOption | null;
  notifiedAt: string | null;
  recoveredAt: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
  } | null;
}

interface Stats {
  active: number;
  notified: number;
  recovered: number;
  expired: number;
  totalActiveValue: number;
  totalRecoveredValue: number;
}

const statusColors: Record<string, string> = {
  ACTIVE: "bg-yellow-100 text-yellow-800",
  NOTIFIED: "bg-blue-100 text-blue-800",
  RECOVERED: "bg-green-100 text-green-800",
  EXPIRED: "bg-gray-100 text-gray-800",
};

const statusIcons: Record<string, React.ReactNode> = {
  ACTIVE: <Clock className="w-4 h-4" />,
  NOTIFIED: <Bell className="w-4 h-4" />,
  RECOVERED: <CheckCircle className="w-4 h-4" />,
  EXPIRED: <XCircle className="w-4 h-4" />,
};

export default function AbandonedCartsPage() {
  const [carts, setCarts] = React.useState<AbandonedCart[]>([]);
  const [stats, setStats] = React.useState<Stats | null>(null);
  const [availableCoupons, setAvailableCoupons] = React.useState<CouponOption[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [sendingNotification, setSendingNotification] = React.useState<string | null>(null);
  const [selectedCoupons, setSelectedCoupons] = React.useState<Record<string, string>>({});
  const [couponDropdown, setCouponDropdown] = React.useState<string | null>(null);

  const fetchCarts = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/admin/abandoned-carts?status=${statusFilter}`);
      if (response.ok) {
        const data = await response.json();
        setCarts(data.carts);
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Failed to fetch abandoned carts:", error);
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  const fetchCoupons = async () => {
    try {
      const response = await fetch("/api/admin/coupons?active=true");
      if (response.ok) {
        const data = await response.json();
        setAvailableCoupons(data.coupons || []);
      }
    } catch (error) {
      console.error("Failed to fetch coupons:", error);
    }
  };

  React.useEffect(() => {
    fetchCarts();
    fetchCoupons();
  }, [fetchCarts]);

  const sendNotification = async (cartId: string) => {
    setSendingNotification(cartId);
    try {
      const couponId = selectedCoupons[cartId];
      const response = await fetch(`/api/admin/abandoned-carts/${cartId}/notify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ couponId: couponId || null }),
      });

      if (!response.ok) {
        throw new Error("Failed to send notification");
      }

      const data = await response.json();

      // Open WhatsApp if available
      if (data.whatsappLink) {
        window.open(data.whatsappLink, "_blank");
      }

      toast.success("Notification sent successfully");
      fetchCarts();
    } catch {
      toast.error("Failed to send notification");
    } finally {
      setSendingNotification(null);
      setCouponDropdown(null);
    }
  };

  const handleCouponSelect = (cartId: string, couponId: string) => {
    setSelectedCoupons((prev) => ({
      ...prev,
      [cartId]: couponId,
    }));
    setCouponDropdown(null);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">Abandoned Carts</h1>
          <p className="text-gray-500 text-sm mt-1">
            Recover lost sales with targeted notifications
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-yellow-800 mb-2">
              <Clock className="w-5 h-5" />
              <span className="font-medium">Active</span>
            </div>
            <p className="text-2xl font-bold text-yellow-900">{stats.active}</p>
            <p className="text-sm text-yellow-700">
              {formatPrice(stats.totalActiveValue)} potential
            </p>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-blue-800 mb-2">
              <Bell className="w-5 h-5" />
              <span className="font-medium">Notified</span>
            </div>
            <p className="text-2xl font-bold text-blue-900">{stats.notified}</p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-green-800 mb-2">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Recovered</span>
            </div>
            <p className="text-2xl font-bold text-green-900">{stats.recovered}</p>
            <p className="text-sm text-green-700">
              {formatPrice(stats.totalRecoveredValue)} recovered
            </p>
          </div>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-gray-800 mb-2">
              <XCircle className="w-5 h-5" />
              <span className="font-medium">Expired</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.expired}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        {["all", "ACTIVE", "NOTIFIED", "RECOVERED", "EXPIRED"].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
              statusFilter === status
                ? "bg-black text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {status === "all" ? "All" : status.charAt(0) + status.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {/* Cart List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
        </div>
      ) : carts.length === 0 ? (
        <div className="text-center py-12">
          <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No abandoned carts found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {carts.map((cart) => (
            <div
              key={cart.id}
              className="bg-white border border-gray-200 rounded-lg p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded ${
                        statusColors[cart.status]
                      }`}
                    >
                      {statusIcons[cart.status]}
                      {cart.status}
                    </span>
                    {cart.coupon && (
                      <span className="flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-gold/10 text-gold rounded">
                        <Ticket className="w-3 h-3" />
                        {formatDiscount(
                          cart.coupon.discountType as "PERCENTAGE" | "FIXED_AMOUNT" | "FREE_SHIPPING",
                          cart.coupon.discountValue
                        )}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">
                    Created {format(new Date(cart.createdAt), "MMM d, yyyy 'at' h:mm a")}
                  </p>
                </div>
                <p className="text-xl font-bold">{formatPrice(Number(cart.totalValue))}</p>
              </div>

              {/* Contact Info */}
              <div className="flex flex-wrap gap-4 mb-4 text-sm">
                {(cart.user?.email || cart.email) && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Mail className="w-4 h-4" />
                    {cart.user?.email || cart.email}
                  </div>
                )}
                {cart.phone && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <MessageCircle className="w-4 h-4" />
                    {cart.phone}
                  </div>
                )}
                {cart.user?.name && (
                  <span className="text-gray-600">({cart.user.name})</span>
                )}
              </div>

              {/* Items Preview */}
              <div className="flex items-center gap-2 mb-4">
                {(cart.items as AbandonedCart["items"]).slice(0, 4).map((item, i) => (
                  <div
                    key={i}
                    className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center text-xs text-gray-500"
                    title={item.name}
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover rounded"
                      />
                    ) : (
                      "IMG"
                    )}
                  </div>
                ))}
                {(cart.items as AbandonedCart["items"]).length > 4 && (
                  <span className="text-sm text-gray-500">
                    +{(cart.items as AbandonedCart["items"]).length - 4} more
                  </span>
                )}
              </div>

              {/* Actions */}
              {cart.status === "ACTIVE" && (
                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-gray-100">
                  {/* Coupon Selector */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setCouponDropdown(couponDropdown === cart.id ? null : cart.id)}
                      className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition-colors"
                    >
                      <Ticket className="w-4 h-4 text-gray-500" />
                      {selectedCoupons[cart.id] ? (
                        <span className="font-medium">
                          {availableCoupons.find((c) => c.id === selectedCoupons[cart.id])?.code}
                        </span>
                      ) : (
                        <span className="text-gray-500">Select coupon</span>
                      )}
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    </button>

                    {couponDropdown === cart.id && (
                      <div className="absolute z-10 mt-1 w-64 bg-white border border-gray-200 rounded-lg shadow-lg py-1 max-h-64 overflow-y-auto">
                        <button
                          type="button"
                          onClick={() => handleCouponSelect(cart.id, "")}
                          className="w-full px-4 py-2 text-left text-sm text-gray-500 hover:bg-gray-50"
                        >
                          No coupon
                        </button>
                        {availableCoupons.map((coupon) => (
                          <button
                            key={coupon.id}
                            type="button"
                            onClick={() => handleCouponSelect(cart.id, coupon.id)}
                            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between"
                          >
                            <div>
                              <code className="font-mono font-medium">{coupon.code}</code>
                              <p className="text-xs text-gray-500">{coupon.name}</p>
                            </div>
                            <span className="text-gold font-medium">
                              {formatDiscount(
                                coupon.discountType as "PERCENTAGE" | "FIXED_AMOUNT" | "FREE_SHIPPING",
                                coupon.discountValue
                              )}
                            </span>
                          </button>
                        ))}
                        <div className="border-t border-gray-100 mt-1 pt-1">
                          <a
                            href="/admin/coupons/new"
                            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gold hover:bg-gold/5"
                          >
                            <Plus className="w-4 h-4" />
                            Create new coupon
                          </a>
                        </div>
                      </div>
                    )}
                  </div>

                  <Button
                    size="sm"
                    onClick={() => sendNotification(cart.id)}
                    isLoading={sendingNotification === cart.id}
                    disabled={!cart.email && !cart.phone}
                  >
                    <Bell className="w-4 h-4 mr-2" />
                    Send Notification
                  </Button>
                </div>
              )}

              {cart.status === "NOTIFIED" && cart.recoveryCode && (
                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-gray-100">
                  <span className="text-sm text-gray-600">
                    Recovery code: <code className="bg-gray-100 px-2 py-0.5 rounded">{cart.recoveryCode}</code>
                  </span>
                  <a
                    href={`${process.env.NEXT_PUBLIC_SITE_URL || ""}/recover/${cart.recoveryCode}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-gold hover:underline flex items-center gap-1"
                  >
                    View recovery page <ExternalLink className="w-3 h-3" />
                  </a>
                  <span className="text-xs text-gray-400">
                    (Link is for the customer only; opening it while logged in as admin will not restore the cart.)
                  </span>
                </div>
              )}

              {cart.recoveredAt && (
                <div className="pt-4 border-t border-gray-100">
                  <p className="text-sm text-green-600">
                    Recovered on {format(new Date(cart.recoveredAt), "MMM d, yyyy 'at' h:mm a")}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
