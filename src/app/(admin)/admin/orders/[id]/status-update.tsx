"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface OrderStatusUpdateProps {
  orderId: string;
  currentStatus: string;
  currentPaymentStatus: string;
}

const orderStatuses = [
  { value: "PENDING", label: "Pending", color: "bg-yellow-500" },
  { value: "CONFIRMED", label: "Confirmed", color: "bg-blue-500" },
  { value: "PROCESSING", label: "Processing", color: "bg-purple-500" },
  { value: "SHIPPED", label: "Shipped", color: "bg-indigo-500" },
  { value: "DELIVERED", label: "Delivered", color: "bg-green-500" },
  { value: "CANCELLED", label: "Cancelled", color: "bg-red-500" },
];

const paymentStatuses = [
  { value: "PENDING", label: "Pending", color: "bg-yellow-500" },
  { value: "PAID", label: "Paid", color: "bg-green-500" },
  { value: "FAILED", label: "Failed", color: "bg-red-500" },
  { value: "REFUNDED", label: "Refunded", color: "bg-blue-500" },
];

export const OrderStatusUpdate: React.FC<OrderStatusUpdateProps> = ({
  orderId,
  currentStatus,
  currentPaymentStatus,
}) => {
  const router = useRouter();
  const [status, setStatus] = React.useState(currentStatus);
  const [paymentStatus, setPaymentStatus] = React.useState(currentPaymentStatus);
  const [isUpdating, setIsUpdating] = React.useState(false);

  const handleStatusChange = async (value: string) => {
    setStatus(value);
    await updateOrder({ status: value });
  };

  const handlePaymentStatusChange = async (value: string) => {
    setPaymentStatus(value);
    await updateOrder({ paymentStatus: value });
  };

  const updateOrder = async (data: { status?: string; paymentStatus?: string }) => {
    setIsUpdating(true);

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to update order");
      }

      toast.success("Order updated successfully");
      router.refresh();
    } catch (error) {
      toast.error("Failed to update order");
    } finally {
      setIsUpdating(false);
    }
  };

  const currentOrderStatus = orderStatuses.find(s => s.value === status);
  const currentPaymentStatusConfig = paymentStatuses.find(s => s.value === paymentStatus);

  return (
    <div className="flex flex-wrap items-center gap-4">
      {isUpdating && (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          Updating...
        </div>
      )}

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
          Order Status
        </label>
        <Select value={status} onValueChange={handleStatusChange} disabled={isUpdating}>
          <SelectTrigger className="w-[160px] bg-white border-gray-200 focus:ring-gold focus:border-gold">
            <div className="flex items-center gap-2">
              <span className={cn("w-2 h-2 rounded-full", currentOrderStatus?.color)} />
              <SelectValue />
            </div>
          </SelectTrigger>
          <SelectContent>
            {orderStatuses.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                <div className="flex items-center gap-2">
                  <span className={cn("w-2 h-2 rounded-full", s.color)} />
                  {s.label}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
          Payment
        </label>
        <Select
          value={paymentStatus}
          onValueChange={handlePaymentStatusChange}
          disabled={isUpdating}
        >
          <SelectTrigger className="w-[140px] bg-white border-gray-200 focus:ring-gold focus:border-gold">
            <div className="flex items-center gap-2">
              <span className={cn("w-2 h-2 rounded-full", currentPaymentStatusConfig?.color)} />
              <SelectValue />
            </div>
          </SelectTrigger>
          <SelectContent>
            {paymentStatuses.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                <div className="flex items-center gap-2">
                  <span className={cn("w-2 h-2 rounded-full", s.color)} />
                  {s.label}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
