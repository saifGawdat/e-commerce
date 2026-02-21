import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET all users with points (admin)
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";
    const sortBy = searchParams.get("sortBy") || "balance";
    const sortOrder = searchParams.get("sortOrder") || "desc";
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.user = {
        OR: [
          { name: { contains: search } },
          { email: { contains: search } },
        ],
      };
    }

    const orderBy: any = {};
    if (sortBy === "balance") {
      orderBy.balance = sortOrder;
    } else if (sortBy === "lifetimeEarned") {
      orderBy.lifetimeEarned = sortOrder;
    } else if (sortBy === "lifetimeSpent") {
      orderBy.lifetimeSpent = sortOrder;
    } else {
      orderBy.updatedAt = sortOrder;
    }

    const [userPoints, total, stats] = await Promise.all([
      prisma.userPoints.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
              createdAt: true,
            },
          },
        },
      }),
      prisma.userPoints.count({ where }),
      prisma.userPoints.aggregate({
        _sum: {
          balance: true,
          lifetimeEarned: true,
          lifetimeSpent: true,
        },
        _count: true,
      }),
    ]);

    return NextResponse.json({
      userPoints,
      stats: {
        totalUsers: stats._count,
        totalActivePoints: stats._sum.balance || 0,
        totalEarned: stats._sum.lifetimeEarned || 0,
        totalRedeemed: stats._sum.lifetimeSpent || 0,
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching user points:", error);
    return NextResponse.json(
      { error: "Failed to fetch user points" },
      { status: 500 }
    );
  }
}
