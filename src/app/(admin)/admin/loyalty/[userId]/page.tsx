"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { formatDistanceToNow, format } from "date-fns";
import {
  Award,
  ArrowLeft,
  User,
  TrendingUp,
  TrendingDown,
  Coins,
  Plus,
  Minus,
  Loader2,
  ShoppingBag,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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

interface UserData {
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
    createdAt: string;
    _count: { orders: number };
  };
  points: {
    balance: number;
    lifetimeEarned: number;
    lifetimeSpent: number;
  };
  recentTransactions: Transaction[];
}

export default function UserLoyaltyPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.userId as string;

  const [data, setData] = React.useState<UserData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [adjustDialogOpen, setAdjustDialogOpen] = React.useState(false);
  const [adjustType, setAdjustType] = React.useState<"credit" | "debit">("credit");
  const [adjustAmount, setAdjustAmount] = React.useState("");
  const [adjustDescription, setAdjustDescription] = React.useState("");
  const [isAdjusting, setIsAdjusting] = React.useState(false);

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/admin/loyalty/${userId}`);
      const result = await response.json();

      if (!response.ok) throw new Error(result.error);

      setData(result);
    } catch (error) {
      toast.error("Failed to fetch user data");
      router.push("/admin/loyalty");
    } finally {
      setIsLoading(false);
    }
  }, [userId, router]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAdjust = async () => {
    const amount = parseInt(adjustAmount);
    if (!amount || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    setIsAdjusting(true);
    try {
      const response = await fetch(`/api/admin/loyalty/${userId}/adjust`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          type: adjustType === "credit" ? "MANUAL_CREDIT" : "MANUAL_DEBIT",
          description: adjustDescription || undefined,
        }),
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.error);

      toast.success(
        `Successfully ${adjustType === "credit" ? "added" : "deducted"} ${amount} points`
      );
      setAdjustDialogOpen(false);
      setAdjustAmount("");
      setAdjustDescription("");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to adjust points");
    } finally {
      setIsAdjusting(false);
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "EARNED":
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      case "REDEEMED":
        return <TrendingDown className="w-4 h-4 text-purple-600" />;
      case "MANUAL_CREDIT":
        return <Plus className="w-4 h-4 text-blue-600" />;
      case "MANUAL_DEBIT":
        return <Minus className="w-4 h-4 text-red-600" />;
      case "REFUND":
        return <TrendingUp className="w-4 h-4 text-amber-600" />;
      case "EXPIRED":
        return <TrendingDown className="w-4 h-4 text-gray-400" />;
      default:
        return <Coins className="w-4 h-4 text-gray-400" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case "EARNED":
      case "MANUAL_CREDIT":
      case "REFUND":
        return "text-green-600";
      case "REDEEMED":
      case "MANUAL_DEBIT":
      case "EXPIRED":
        return "text-red-600";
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/loyalty">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Member Details</h1>
          <p className="text-gray-500 text-sm">View and manage member points</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - User Info */}
        <div className="space-y-6">
          {/* User Card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                {data.user.image ? (
                  <img
                    src={data.user.image}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-8 h-8 text-gray-500" />
                )}
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  {data.user.name || "Anonymous"}
                </h2>
                <p className="text-gray-500">{data.user.email}</p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="w-4 h-4" />
                Member since {format(new Date(data.user.createdAt), "MMM d, yyyy")}
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <ShoppingBag className="w-4 h-4" />
                {data.user._count.orders} orders placed
              </div>
            </div>
          </div>

          {/* Points Summary */}
          <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl p-6 text-white">
            <div className="flex items-center gap-2 mb-4">
              <Award className="w-6 h-6" />
              <span className="font-medium">Points Balance</span>
            </div>
            <p className="text-4xl font-bold mb-6">
              {data.points.balance.toLocaleString()}
            </p>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-amber-100">Lifetime Earned</p>
                <p className="font-semibold">
                  +{data.points.lifetimeEarned.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-amber-100">Lifetime Spent</p>
                <p className="font-semibold">
                  -{data.points.lifetimeSpent.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Adjust Points */}
          <Dialog open={adjustDialogOpen} onOpenChange={setAdjustDialogOpen}>
            <DialogTrigger asChild>
              <Button className="w-full gap-2">
                <Award className="w-4 h-4" />
                Adjust Points
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Adjust Points</DialogTitle>
                <DialogDescription>
                  Manually add or deduct points for this member.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={adjustType === "credit" ? "default" : "outline"}
                    onClick={() => setAdjustType("credit")}
                    className="flex-1 gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Points
                  </Button>
                  <Button
                    type="button"
                    variant={adjustType === "debit" ? "default" : "outline"}
                    onClick={() => setAdjustType("debit")}
                    className="flex-1 gap-2"
                  >
                    <Minus className="w-4 h-4" />
                    Deduct Points
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    min="1"
                    placeholder="Enter points amount"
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
                  {adjustType === "credit" ? "Add" : "Deduct"} Points
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Right Column - Transactions */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="font-semibold">Transaction History</h3>
            </div>

            {data.recentTransactions.length === 0 ? (
              <div className="text-center py-12">
                <Coins className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No transactions yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {data.recentTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                        {getTransactionIcon(tx.type)}
                      </div>
                      <div>
                        <p className="font-medium">
                          {tx.type.replace(/_/g, " ")}
                        </p>
                        <p className="text-sm text-gray-500">
                          {tx.description || (
                            tx.order ? `Order #${tx.order.orderNumber}` : "No description"
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className={cn("font-semibold", getTransactionColor(tx.type))}>
                        {["EARNED", "MANUAL_CREDIT", "REFUND"].includes(tx.type) ? "+" : "-"}
                        {tx.amount.toLocaleString()}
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
