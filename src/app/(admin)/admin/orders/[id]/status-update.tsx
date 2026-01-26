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

interface OrderStatusUpdateProps {
  orderId: string;
  currentStatus: string;
  currentPaymentStatus: string;
}

const orderStatuses = [
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "PROCESSING", label: "Processing" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
];

const paymentStatuses = [
  { value: "PENDING", label: "Pending" },
  { value: "PAID", label: "Paid" },
  { value: "FAILED", label: "Failed" },
  { value: "REFUNDED", label: "Refunded" },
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

  return (
    <div className="flex items-center gap-4">
      <div>
        <label className="block text-xs text-gray-500 mb-1">Order Status</label>
        <Select value={status} onValueChange={handleStatusChange} disabled={isUpdating}>
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {orderStatuses.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="block text-xs text-gray-500 mb-1">Payment</label>
        <Select
          value={paymentStatus}
          onValueChange={handlePaymentStatusChange}
          disabled={isUpdating}
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {paymentStatuses.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
