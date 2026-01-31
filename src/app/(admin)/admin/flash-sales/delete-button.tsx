"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

interface DeleteFlashSaleButtonProps {
  flashSaleId: string;
  flashSaleName: string;
}

export const DeleteFlashSaleButton: React.FC<DeleteFlashSaleButtonProps> = ({
  flashSaleId,
  flashSaleName,
}) => {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = React.useState(false);

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${flashSaleName}"?`)) {
      return;
    }

    setIsDeleting(true);

    try {
      const response = await fetch(`/api/admin/flash-sales/${flashSaleId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete flash sale");
      }

      toast.success("Flash sale deleted successfully");
      router.refresh();
    } catch (error) {
      toast.error("Failed to delete flash sale");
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
