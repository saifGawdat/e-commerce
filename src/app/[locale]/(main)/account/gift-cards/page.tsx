"use client";

import * as React from "react";
import { formatDistanceToNow, format } from "date-fns";
import {
  Gift,
  Plus,
  Loader2,
  CreditCard,
  Check,
  X,
  Copy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface GiftCardTransaction {
  id: string;
  type: string;
  amount: number;
  description: string | null;
  createdAt: string;
}

interface GiftCard {
  id: string;
  code: string;
  currentBalance: number;
  initialBalance: number;
  status: string;
  expiresAt: string | null;
  senderName: string | null;
  personalMessage: string | null;
  createdAt: string;
  recentTransactions: GiftCardTransaction[];
}

export default function GiftCardsPage() {
  const [giftCards, setGiftCards] = React.useState<GiftCard[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [claimCode, setClaimCode] = React.useState("");
  const [isClaiming, setIsClaiming] = React.useState(false);
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);

  const fetchGiftCards = React.useCallback(async () => {
    try {
      const response = await fetch("/api/gift-cards/my-cards");
      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        setGiftCards(data.giftCards || []);
      }
    } catch {
      setError("Failed to load gift cards");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchGiftCards();
  }, [fetchGiftCards]);

  const handleClaim = async () => {
    if (!claimCode.trim()) {
      toast.error("Please enter a gift card code");
      return;
    }

    setIsClaiming(true);
    try {
      const response = await fetch("/api/gift-cards/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: claimCode.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Failed to claim gift card");
        return;
      }

      toast.success("Gift card claimed successfully!");
      setClaimCode("");
      fetchGiftCards();
    } catch {
      toast.error("Failed to claim gift card");
    } finally {
      setIsClaiming(false);
    }
  };

  const copyCode = async (code: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success("Code copied");
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case "DEPLETED":
        return <Badge className="bg-gray-100 text-gray-800">Empty</Badge>;
      case "EXPIRED":
        return <Badge className="bg-red-100 text-red-800">Expired</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Gift className="w-6 h-6 text-purple-600" />
        <h1 className="text-2xl font-heading">My Gift Cards</h1>
      </div>

      {/* Claim Card Section */}
      <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
        <h3 className="font-medium mb-3 flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add a Gift Card
        </h3>
        <div className="flex gap-2">
          <Input
            value={claimCode}
            onChange={(e) => setClaimCode(e.target.value.toUpperCase())}
            placeholder="Enter gift card code"
            className="font-mono uppercase"
          />
          <Button onClick={handleClaim} disabled={isClaiming}>
            {isClaiming ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Claim"
            )}
          </Button>
        </div>
      </div>

      {error ? (
        <div className="text-center py-8 bg-gray-50 rounded-xl">
          <Gift className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">{error}</p>
        </div>
      ) : giftCards.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-2">No gift cards yet</p>
          <p className="text-sm text-gray-400">
            Enter a gift card code above to add it to your account
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {giftCards.map((card) => (
            <div
              key={card.id}
              className={cn(
                "bg-white rounded-xl border p-4",
                card.status === "ACTIVE"
                  ? "border-purple-200"
                  : "border-gray-200 opacity-75"
              )}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">
                    {card.code}
                  </code>
                  <button
                    onClick={() => copyCode(card.code)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    {copiedCode === card.code ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {getStatusBadge(card.status)}
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500">Balance</p>
                  <p className="text-xl font-bold text-purple-600">
                    E£{card.currentBalance.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Initial Value</p>
                  <p className="text-lg text-gray-600">
                    E£{card.initialBalance.toFixed(2)}
                  </p>
                </div>
              </div>

              {card.senderName && (
                <p className="text-sm text-gray-600 mb-2">
                  From: {card.senderName}
                </p>
              )}

              {card.personalMessage && (
                <div className="bg-gray-50 rounded-lg p-3 mb-3">
                  <p className="text-sm italic text-gray-600">
                    "{card.personalMessage}"
                  </p>
                </div>
              )}

              <div className="flex justify-between text-xs text-gray-400">
                <span>
                  Added {format(new Date(card.createdAt), "MMM d, yyyy")}
                </span>
                {card.expiresAt && (
                  <span>
                    Expires {format(new Date(card.expiresAt), "MMM d, yyyy")}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
