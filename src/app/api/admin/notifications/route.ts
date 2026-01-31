import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET notification logs (admin)
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (session?.user?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const type = searchParams.get("type");
    const status = searchParams.get("status");
    const skip = (page - 1) * limit;

    const where: any = {};

    if (type && type !== "all") {
      where.type = type;
    }

    if (status && status !== "all") {
      where.status = status;
    }

    const [logs, total, stats] = await Promise.all([
      prisma.notificationLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          user: {
            select: { name: true, email: true },
          },
        },
      }),
      prisma.notificationLog.count({ where }),
      // Get stats
      prisma.$queryRaw<any[]>`
        SELECT
          type,
          status,
          COUNT(*) as count
        FROM NotificationLog
        WHERE createdAt > DATE_SUB(NOW(), INTERVAL 30 DAY)
        GROUP BY type, status
      `,
    ]);

    // Process stats
    const statsSummary = {
      total: 0,
      sent: 0,
      failed: 0,
      byType: {} as Record<string, { sent: number; failed: number }>,
    };

    for (const row of stats) {
      const count = Number(row.count);
      statsSummary.total += count;

      if (row.status === "SENT") {
        statsSummary.sent += count;
      } else if (row.status === "FAILED") {
        statsSummary.failed += count;
      }

      if (!statsSummary.byType[row.type]) {
        statsSummary.byType[row.type] = { sent: 0, failed: 0 };
      }

      if (row.status === "SENT") {
        statsSummary.byType[row.type].sent += count;
      } else if (row.status === "FAILED") {
        statsSummary.byType[row.type].failed += count;
      }
    }

    return NextResponse.json({
      logs,
      stats: statsSummary,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching notification logs:", error);
    return NextResponse.json(
      { error: "Failed to fetch logs" },
      { status: 500 }
    );
  }
}
