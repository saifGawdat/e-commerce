"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

interface DeleteCouponButtonProps {
  couponId: string;
  couponCode: string;
  usageCount: number;
}

export const DeleteCouponButton: React.FC<DeleteCouponButtonProps> = ({
  couponId,
  couponCode,
  usageCount,
}) => {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = React.useState(false);

  const handleDelete = async () => {
    const message =
      usageCount > 0
        ? `This coupon has been used ${usageCount} times. It will be deactivated instead of deleted. Continue?`
        : `Are you sure you want to delete coupon "${couponCode}"?`;

    if (!confirm(message)) {
      return;
    }

    setIsDeleting(true);

    try {
      const response = await fetch(`/api/admin/coupons/${couponId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete coupon");
      }

      const result = await response.json();

      toast.success(result.message || "Coupon deleted successfully");
      router.refresh();
    } catch {
      toast.error("Failed to delete coupon");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
};
