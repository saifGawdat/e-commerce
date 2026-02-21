"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { formatDistanceToNow, format } from "date-fns";
import {
  Gift,
  ArrowLeft,
  Copy,
  Check,
  Loader2,
  Plus,
  Minus,
  Ban,
  User,
  Mail,
  Calendar,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Transaction {
  id: string;
  type: string;
  amount: number;
  balance: number;
  description: string | null;
  orderId: string | null;
  createdAt: string;
  order: { orderNumber: string } | null;
}

interface GiftCardData {
  giftCard: {
    id: string;
    code: string;
    initialBalance: number;
    currentBalance: number;
    status: string;
    recipientEmail: string | null;
    recipientName: string | null;
    senderName: string | null;
    personalMessage: string | null;
    expiresAt: string | null;
    createdAt: string;
    createdByAdmin: boolean;
    purchasedBy: { id: string; name: string | null; email: string } | null;
    owner: { id: string; name: string | null; email: string } | null;
    transactions: Transaction[];
  };
}

export default function GiftCardDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [data, setData] = React.useState<GiftCardData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [copiedCode, setCopiedCode] = React.useState(false);
  const [adjustDialogOpen, setAdjustDialogOpen] = React.useState(false);
  const [adjustType, setAdjustType] = React.useState<"credit" | "debit">("credit");
  const [adjustAmount, setAdjustAmount] = React.useState("");
  const [adjustDescription, setAdjustDescription] = React.useState("");
  const [isAdjusting, setIsAdjusting] = React.useState(false);
  const [isDisabling, setIsDisabling] = React.useState(false);

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/admin/gift-cards/${id}`);
      const result = await response.json();

      if (!response.ok) throw new Error(result.error);

      setData(result);
    } catch (error) {
      toast.error("Failed to fetch gift card");
      router.push("/admin/gift-cards");
    } finally {
      setIsLoading(false);
    }
  }, [id, router]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const copyCode = async () => {
    if (data?.giftCard.code) {
      await navigator.clipboard.writeText(data.giftCard.code);
      setCopiedCode(true);
      toast.success("Code copied to clipboard");
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleAdjust = async () => {
    const amount = parseFloat(adjustAmount);
    if (!amount || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    setIsAdjusting(true);
    try {
      const response = await fetch(`/api/admin/gift-cards/${id}/adjust`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          type: adjustType,
          description: adjustDescription || undefined,
        }),
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.error);

      toast.success("Balance adjusted successfully");
      setAdjustDialogOpen(false);
      setAdjustAmount("");
      setAdjustDescription("");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to adjust balance");
    } finally {
      setIsAdjusting(false);
    }
  };

  const handleDisable = async () => {
    if (!confirm("Are you sure you want to disable this gift card? This cannot be undone.")) {
      return;
    }

    setIsDisabling(true);
    try {
      const response = await fetch(`/api/admin/gift-cards/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.error);

      toast.success("Gift card disabled");
      router.push("/admin/gift-cards");
    } catch (error: any) {
      toast.error(error.message || "Failed to disable gift card");
    } finally {
      setIsDisabling(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case "DEPLETED":
        return <Badge className="bg-gray-100 text-gray-800">Depleted</Badge>;
      case "EXPIRED":
        return <Badge className="bg-red-100 text-red-800">Expired</Badge>;
      case "DISABLED":
        return <Badge className="bg-red-100 text-red-800">Disabled</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case "ISSUED":
      case "PURCHASED":
      case "REFUND":
        return "text-green-600";
      case "REDEEMED":
      case "EXPIRED":
        return "text-red-600";
      case "ADJUSTMENT":
        return "text-blue-600";
      default:
        return "text-gray-600";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!data) return null;

  const card = data.giftCard;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/gift-cards">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Gift Card Details</h1>
            <p className="text-gray-500 text-sm">View and manage gift card</p>
          </div>
        </div>

        {card.status === "ACTIVE" && (
          <Button
            variant="outline"
            onClick={handleDisable}
            disabled={isDisabling}
            className="text-red-600 hover:text-red-700 hover:bg-red-50 gap-2"
          >
            {isDisabling ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Ban className="w-4 h-4" />
            )}
            Disable Card
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Card Info */}
        <div className="space-y-6">
          {/* Code Card */}
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <Gift className="w-8 h-8" />
              {getStatusBadge(card.status)}
            </div>

            <div className="mb-6">
              <p className="text-purple-100 text-sm mb-1">Card Code</p>
              <div className="flex items-center gap-2">
                <code className="text-2xl font-mono font-bold tracking-wider">
                  {card.code}
                </code>
                <button
                  onClick={copyCode}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  {copiedCode ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <Copy className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-purple-100 text-sm">Balance</p>
                <p className="text-2xl font-bold">
                  E£{card.currentBalance.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-purple-100 text-sm">Initial</p>
                <p className="text-2xl font-bold">
                  E£{card.initialBalance.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          {/* Details Card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
            <h3 className="font-semibold">Details</h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="w-4 h-4" />
                Created {format(new Date(card.createdAt), "MMM d, yyyy")}
              </div>

              {card.expiresAt && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  Expires {format(new Date(card.expiresAt), "MMM d, yyyy")}
                </div>
              )}

              {card.recipientEmail && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="w-4 h-4" />
                  {card.recipientEmail}
                </div>
              )}

              {card.recipientName && (
                <div className="flex items-center gap-2 text-gray-600">
                  <User className="w-4 h-4" />
                  To: {card.recipientName}
                </div>
              )}

              {card.senderName && (
                <div className="flex items-center gap-2 text-gray-600">
                  <User className="w-4 h-4" />
                  From: {card.senderName}
                </div>
              )}

              {card.owner && (
                <div className="flex items-center gap-2 text-gray-600">
                  <CreditCard className="w-4 h-4" />
                  Owned by: {card.owner.name || card.owner.email}
                </div>
              )}
            </div>

            {card.personalMessage && (
              <div className="pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-500 mb-1">Personal Message:</p>
                <p className="text-sm italic">"{card.personalMessage}"</p>
              </div>
            )}
          </div>

          {/* Adjust Balance */}
          {card.status === "ACTIVE" && (
            <Dialog open={adjustDialogOpen} onOpenChange={setAdjustDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full gap-2">
                  <Gift className="w-4 h-4" />
                  Adjust Balance
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Adjust Balance</DialogTitle>
                  <DialogDescription>
                    Manually add or deduct balance for this gift card.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={adjustType === "credit" ? "primary" : "outline"}
                      onClick={() => setAdjustType("credit")}
                      className="flex-1 gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Balance
                    </Button>
                    <Button
                      type="button"
                      variant={adjustType === "debit" ? "primary" : "outline"}
                      onClick={() => setAdjustType("debit")}
                      className="flex-1 gap-2"
                    >
                      <Minus className="w-4 h-4" />
                      Deduct Balance
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount (EGP)</Label>
                    <Input
                      id="amount"
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="Enter amount"
                      value={adjustAmount}
                      onChange={(e) => setAdjustAmount(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Reason (Optional)</Label>
                    <Textarea
                      id="description"
                      placeholder="Enter reason for adjustment..."
                      value={adjustDescription}
                      onChange={(e) => setAdjustDescription(e.target.value)}
                    />
                  </div>
                </div>

                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setAdjustDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleAdjust} disabled={isAdjusting}>
                    {isAdjusting ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : null}
                    {adjustType === "credit" ? "Add" : "Deduct"} Balance
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Right Column - Transactions */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="font-semibold">Transaction History</h3>
            </div>

            {card.transactions.length === 0 ? (
              <div className="text-center py-12">
                <Gift className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No transactions yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {card.transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
                  >
                    <div>
                      <p className="font-medium">{tx.type.replace(/_/g, " ")}</p>
                      <p className="text-sm text-gray-500">
                        {tx.description || (
                          tx.order ? `Order #${tx.order.orderNumber}` : "-"
                        )}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className={cn("font-semibold", getTransactionColor(tx.type))}>
                        {["ISSUED", "PURCHASED", "REFUND"].includes(tx.type) ||
                        (tx.type === "ADJUSTMENT" && tx.amount > 0)
                          ? "+"
                          : "-"}
                        E£{tx.amount.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-400">
                        Balance: E£{tx.balance.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-400">
                        {formatDistanceToNow(new Date(tx.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
