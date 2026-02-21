"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Gift,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export default function NewGiftCardPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const [formData, setFormData] = React.useState({
    amount: "",
    recipientEmail: "",
    recipientName: "",
    senderName: "",
    personalMessage: "",
    expiryDays: "365",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const amount = parseFloat(formData.amount);
    if (!amount || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/gift-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          recipientEmail: formData.recipientEmail || undefined,
          recipientName: formData.recipientName || undefined,
          senderName: formData.senderName || undefined,
          personalMessage: formData.personalMessage || undefined,
          expiryDays: formData.expiryDays === "never" ? null : parseInt(formData.expiryDays),
        }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      toast.success("Gift card created successfully");
      router.push(`/admin/gift-cards/${data.giftCard.id}`);
    } catch (error: any) {
      toast.error(error.message || "Failed to create gift card");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/gift-cards">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Create Gift Card</h1>
          <p className="text-gray-500 text-sm">Issue a new digital gift card</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
            <Gift className="w-6 h-6 text-purple-600" />
            <h2 className="text-lg font-semibold">Gift Card Details</h2>
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount">Amount (EGP) *</Label>
            <Input
              id="amount"
              type="number"
              min="50"
              max="5000"
              step="0.01"
              placeholder="Enter amount (e.g., 100)"
              value={formData.amount}
              onChange={(e) =>
                setFormData({ ...formData, amount: e.target.value })
              }
              required
            />
            <p className="text-xs text-gray-500">Minimum: E£50 | Maximum: E£5,000</p>
          </div>

          {/* Expiry */}
          <div className="space-y-2">
            <Label htmlFor="expiryDays">Validity Period</Label>
            <Select
              value={formData.expiryDays}
              onValueChange={(value) =>
                setFormData({ ...formData, expiryDays: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 Days</SelectItem>
                <SelectItem value="90">90 Days</SelectItem>
                <SelectItem value="180">180 Days</SelectItem>
                <SelectItem value="365">1 Year</SelectItem>
                <SelectItem value="730">2 Years</SelectItem>
                <SelectItem value="never">Never Expires</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Recipient Info (Optional) */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
          <div className="pb-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold">Recipient Information</h2>
            <p className="text-sm text-gray-500">Optional - for email delivery</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="recipientName">Recipient Name</Label>
              <Input
                id="recipientName"
                placeholder="Enter recipient's name"
                value={formData.recipientName}
                onChange={(e) =>
                  setFormData({ ...formData, recipientName: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="recipientEmail">Recipient Email</Label>
              <Input
                id="recipientEmail"
                type="email"
                placeholder="Enter recipient's email"
                value={formData.recipientEmail}
                onChange={(e) =>
                  setFormData({ ...formData, recipientEmail: e.target.value })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="senderName">From (Sender Name)</Label>
            <Input
              id="senderName"
              placeholder="Enter sender's name"
              value={formData.senderName}
              onChange={(e) =>
                setFormData({ ...formData, senderName: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="personalMessage">Personal Message</Label>
            <Textarea
              id="personalMessage"
              placeholder="Add a personal message (optional)"
              value={formData.personalMessage}
              onChange={(e) =>
                setFormData({ ...formData, personalMessage: e.target.value })
              }
              rows={3}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Link href="/admin/gift-cards">
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={isSubmitting} className="gap-2">
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Gift className="w-4 h-4" />
            )}
            Create Gift Card
          </Button>
        </div>
      </form>
    </div>
  );
}
