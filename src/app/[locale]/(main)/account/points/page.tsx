"use client";

import * as React from "react";
import { formatDistanceToNow } from "date-fns";
import {
  Award,
  TrendingUp,
  TrendingDown,
  Coins,
  Loader2,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Transaction {
  id: string;
  type: string;
  amount: number;
  balance: number;
  description: string | null;
  createdAt: string;
  order: { orderNumber: string } | null;
}

interface PointsData {
  balance: number;
  lifetimeEarned: number;
  lifetimeSpent: number;
  redemptionValue: number;
  redemptionRate: number;
  minRedemption: number;
  maxRedemptionPct: number;
}

export default function PointsPage() {
  const [data, setData] = React.useState<PointsData | null>(null);
  const [transactions, setTransactions] = React.useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [balanceRes, transactionsRes] = await Promise.all([
          fetch("/api/loyalty/balance"),
          fetch("/api/loyalty/transactions?limit=20"),
        ]);

        const balanceData = await balanceRes.json();
        const transactionsData = await transactionsRes.json();

        if (balanceData.error) {
          setError(balanceData.error);
        } else {
          setData(balanceData);
          setTransactions(transactionsData.transactions || []);
        }
      } catch {
        setError("Failed to load points data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "EARNED":
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      case "REDEEMED":
        return <TrendingDown className="w-4 h-4 text-purple-600" />;
      case "MANUAL_CREDIT":
        return <TrendingUp className="w-4 h-4 text-blue-600" />;
      case "MANUAL_DEBIT":
        return <TrendingDown className="w-4 h-4 text-red-600" />;
      case "REFUND":
        return <TrendingUp className="w-4 h-4 text-amber-600" />;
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
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <Award className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Award className="w-6 h-6 text-gold" />
        <h1 className="text-2xl font-heading">Loyalty Points</h1>
      </div>

      {data && (
        <>
          {/* Balance Card */}
          <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl p-6 text-white">
            <div className="flex items-center gap-2 mb-4">
              <Coins className="w-6 h-6" />
              <span className="font-medium">Your Points Balance</span>
            </div>
            <p className="text-4xl font-bold mb-2">
              {data.balance.toLocaleString()}
            </p>
            <p className="text-amber-100">
              Worth E£{data.redemptionValue.toFixed(2)} at checkout
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-sm text-gray-500 mb-1">Total Earned</p>
              <p className="text-xl font-semibold text-green-600">
                +{data.lifetimeEarned.toLocaleString()}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-sm text-gray-500 mb-1">Total Redeemed</p>
              <p className="text-xl font-semibold text-purple-600">
                -{data.lifetimeSpent.toLocaleString()}
              </p>
            </div>
          </div>

          {/* How It Works */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">How It Works</p>
                <ul className="space-y-1 text-blue-700">
                  <li>Earn 1 point for every E£{(1 / data.redemptionRate * 10).toFixed(0)} spent</li>
                  <li>{(1 / data.redemptionRate).toFixed(0)} points = E£1 discount</li>
                  <li>Minimum {data.minRedemption} points to redeem</li>
                  <li>Max {data.maxRedemptionPct}% of order can be paid with points</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Transaction History */}
          <div>
            <h2 className="text-lg font-semibold mb-4">Transaction History</h2>

            {transactions.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-xl">
                <Coins className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No transactions yet</p>
                <p className="text-sm text-gray-400 mt-1">
                  Start shopping to earn points!
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
                {transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                        {getTransactionIcon(tx.type)}
                      </div>
                      <div>
                        <p className="font-medium text-sm">
                          {tx.type.replace(/_/g, " ")}
                        </p>
                        <p className="text-xs text-gray-500">
                          {tx.description || (tx.order ? `Order #${tx.order.orderNumber}` : "")}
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
        </>
      )}
    </div>
  );
}
