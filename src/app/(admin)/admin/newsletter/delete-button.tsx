"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

interface DeleteSubscriberButtonProps {
  subscriberId: string;
  email: string;
}

export const DeleteSubscriberButton: React.FC<DeleteSubscriberButtonProps> = ({
  subscriberId,
  email,
}) => {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = React.useState(false);

  const handleDelete = async () => {
    if (!confirm(`Remove "${email}" from the newsletter?`)) {
      return;
    }

    setIsDeleting(true);

    try {
      const response = await fetch(`/api/admin/newsletter/${subscriberId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to remove subscriber");
      }

      toast.success("Subscriber removed");
      router.refresh();
    } catch (error) {
      toast.error("Failed to remove subscriber");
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
