"use client";

import * as React from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import {
  Award,
  Search,
  TrendingUp,
  TrendingDown,
  Users,
  Coins,
  ArrowUpRight,
  Loader2,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface UserPoint {
  id: string;
  userId: string;
  balance: number;
  lifetimeEarned: number;
  lifetimeSpent: number;
  updatedAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
    createdAt: string;
  };
}

interface Stats {
  totalUsers: number;
  totalActivePoints: number;
  totalEarned: number;
  totalRedeemed: number;
}

export default function LoyaltyPage() {
  const [userPoints, setUserPoints] = React.useState<UserPoint[]>([]);
  const [stats, setStats] = React.useState<Stats | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [sortBy, setSortBy] = React.useState("balance");
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
        sortBy,
        sortOrder: "desc",
      });
      if (search) params.append("search", search);

      const response = await fetch(`/api/admin/loyalty?${params}`);
      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      setUserPoints(data.userPoints);
      setStats(data.stats);
      setTotalPages(data.pagination.totalPages);
    } catch (error) {
      toast.error("Failed to fetch loyalty data");
    } finally {
      setIsLoading(false);
    }
  }, [page, search, sortBy]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchData();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Award className="w-8 h-8 text-gold" />
        <div>
          <h1 className="text-2xl font-bold">Loyalty Points</h1>
          <p className="text-gray-500 text-sm">
            Manage customer loyalty points and rewards
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-sm text-gray-500">Members</span>
            </div>
            <p className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                <Coins className="w-5 h-5 text-amber-600" />
              </div>
              <span className="text-sm text-gray-500">Active Points</span>
            </div>
            <p className="text-2xl font-bold">{stats.totalActivePoints.toLocaleString()}</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <span className="text-sm text-gray-500">Total Earned</span>
            </div>
            <p className="text-2xl font-bold">{stats.totalEarned.toLocaleString()}</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-purple-600" />
              </div>
              <span className="text-sm text-gray-500">Total Redeemed</span>
            </div>
            <p className="text-2xl font-bold">{stats.totalRedeemed.toLocaleString()}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <form onSubmit={handleSearch} className="flex-1 min-w-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-black placeholder:text-gray-400 rounded-lg transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
            />
          </div>
        </form>

        <div className="w-auto shrink-0">
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="balance">Balance (High to Low)</SelectItem>
              <SelectItem value="lifetimeEarned">Lifetime Earned</SelectItem>
              <SelectItem value="lifetimeSpent">Lifetime Spent</SelectItem>
              <SelectItem value="updatedAt">Recently Active</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Users List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      ) : userPoints.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
          <Award className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No members found</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left text-sm font-medium text-gray-500 px-6 py-4">
                  Member
                </th>
                <th className="text-right text-sm font-medium text-gray-500 px-6 py-4">
                  Balance
                </th>
                <th className="text-right text-sm font-medium text-gray-500 px-6 py-4 hidden md:table-cell">
                  Earned
                </th>
                <th className="text-right text-sm font-medium text-gray-500 px-6 py-4 hidden md:table-cell">
                  Spent
                </th>
                <th className="text-right text-sm font-medium text-gray-500 px-6 py-4 hidden sm:table-cell">
                  Last Activity
                </th>
                <th className="text-right text-sm font-medium text-gray-500 px-6 py-4">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {userPoints.map((up) => (
                <tr key={up.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                        {up.user.image ? (
                          <img
                            src={up.user.image}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-5 h-5 text-gray-500" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{up.user.name || "Anonymous"}</p>
                        <p className="text-sm text-gray-500">{up.user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="font-semibold text-amber-600">
                      {up.balance.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right hidden md:table-cell">
                    <span className="text-green-600">
                      +{up.lifetimeEarned.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right hidden md:table-cell">
                    <span className="text-gray-600">
                      -{up.lifetimeSpent.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm text-gray-500 hidden sm:table-cell">
                    {formatDistanceToNow(new Date(up.updatedAt), { addSuffix: true })}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link href={`/admin/loyalty/${up.userId}`}>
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
