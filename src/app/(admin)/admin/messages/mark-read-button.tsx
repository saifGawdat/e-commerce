"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface MarkAsReadButtonProps {
  messageId: string;
}

export const MarkAsReadButton: React.FC<MarkAsReadButtonProps> = ({
  messageId,
}) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);

  const handleMarkAsRead = async () => {
    setIsLoading(true);

    try {
      const response = await fetch(`/api/admin/messages/${messageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read: true }),
      });

      if (!response.ok) {
        throw new Error("Failed to mark as read");
      }

      toast.success("Marked as read");
      router.refresh();
    } catch (error) {
      toast.error("Failed to mark as read");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleMarkAsRead}
      disabled={isLoading}
    >
      <CheckCircle className="w-4 h-4 mr-2" />
      Mark as Read
    </Button>
  );
};
