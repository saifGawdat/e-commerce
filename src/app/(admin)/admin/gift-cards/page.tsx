"use client";

import * as React from "react";
import Link from "next/link";
import { formatDistanceToNow, format } from "date-fns";
import {
  Gift,
  Search,
  Plus,
  Filter,
  Loader2,
  CreditCard,
  Wallet,
  AlertCircle,
  ArrowUpRight,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface GiftCard {
  id: string;
  code: string;
  initialBalance: number;
  currentBalance: number;
  status: string;
  recipientEmail: string | null;
  recipientName: string | null;
  expiresAt: string | null;
  createdAt: string;
  purchasedBy: { name: string | null; email: string } | null;
  owner: { name: string | null; email: string } | null;
}

interface Stats {
  totalCards: number;
  totalIssued: number;
  totalOutstanding: number;
  activeCount: number;
  depletedCount: number;
  expiredCount: number;
  disabledCount: number;
}

export default function GiftCardsPage() {
  const [giftCards, setGiftCards] = React.useState<GiftCard[]>([]);
  const [stats, setStats] = React.useState<Stats | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
      });
      if (search) params.append("search", search);
      if (statusFilter !== "all") params.append("status", statusFilter);

      const response = await fetch(`/api/admin/gift-cards?${params}`);
      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      setGiftCards(data.giftCards);
      setStats(data.stats);
      setTotalPages(data.pagination.totalPages);
    } catch (error) {
      toast.error("Failed to fetch gift cards");
    } finally {
      setIsLoading(false);
    }
  }, [page, search, statusFilter]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchData();
  };

  const copyCode = async (code: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success("Code copied to clipboard");
    setTimeout(() => setCopiedCode(null), 2000);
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
      case "PENDING":
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Gift className="w-8 h-8 text-gold" />
          <div>
            <h1 className="text-2xl font-bold">Gift Cards</h1>
            <p className="text-gray-500 text-sm">
              Manage digital gift cards
            </p>
          </div>
        </div>

        <Link href="/admin/gift-cards/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Create Gift Card
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-purple-600" />
              </div>
              <span className="text-sm text-gray-500">Total Cards</span>
            </div>
            <p className="text-2xl font-bold">{stats.totalCards.toLocaleString()}</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <Wallet className="w-5 h-5 text-green-600" />
              </div>
              <span className="text-sm text-gray-500">Total Issued</span>
            </div>
            <p className="text-2xl font-bold">E£{stats.totalIssued.toLocaleString()}</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                <Gift className="w-5 h-5 text-amber-600" />
              </div>
              <span className="text-sm text-gray-500">Outstanding</span>
            </div>
            <p className="text-2xl font-bold">E£{stats.totalOutstanding.toLocaleString()}</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-sm text-gray-500">Active</span>
            </div>
            <p className="text-2xl font-bold">{stats.activeCount.toLocaleString()}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <form onSubmit={handleSearch} className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search by code or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </form>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="DEPLETED">Depleted</SelectItem>
              <SelectItem value="EXPIRED">Expired</SelectItem>
              <SelectItem value="DISABLED">Disabled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Gift Cards List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      ) : giftCards.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
          <Gift className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No gift cards found</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left text-sm font-medium text-gray-500 px-6 py-4">
                  Code
                </th>
                <th className="text-right text-sm font-medium text-gray-500 px-6 py-4">
                  Balance
                </th>
                <th className="text-center text-sm font-medium text-gray-500 px-6 py-4 hidden md:table-cell">
                  Status
                </th>
                <th className="text-left text-sm font-medium text-gray-500 px-6 py-4 hidden lg:table-cell">
                  Recipient
                </th>
                <th className="text-right text-sm font-medium text-gray-500 px-6 py-4 hidden sm:table-cell">
                  Expires
                </th>
                <th className="text-right text-sm font-medium text-gray-500 px-6 py-4">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {giftCards.map((card) => (
                <tr key={card.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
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
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div>
                      <span className="font-semibold">
                        E£{card.currentBalance.toFixed(2)}
                      </span>
                      <span className="text-gray-400 text-sm ml-1">
                        / E£{card.initialBalance.toFixed(2)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center hidden md:table-cell">
                    {getStatusBadge(card.status)}
                  </td>
                  <td className="px-6 py-4 hidden lg:table-cell">
                    <div className="text-sm">
                      {card.recipientName || card.recipientEmail || (
                        <span className="text-gray-400">-</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-sm text-gray-500 hidden sm:table-cell">
                    {card.expiresAt
                      ? format(new Date(card.expiresAt), "MMM d, yyyy")
                      : "Never"}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link href={`/admin/gift-cards/${card.id}`}>
                      <Button size="sm" variant="outline" className="gap-1">
                        View
                        <ArrowUpRight className="w-3 h-3" />
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="flex items-center px-4 text-sm text-gray-500">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
