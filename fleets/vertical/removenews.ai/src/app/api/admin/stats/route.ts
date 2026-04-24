import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

function isAuthorized(req: NextRequest): boolean {
  const authHeader = req.headers.get("authorization");
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) return false;
  return authHeader === `Bearer ${adminPassword}`;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

    const [totalLeads, totalSubmissions, leadsToday, leadsThisWeek] =
      await Promise.all([
        prisma.lead.count(),
        prisma.submission.count(),
        prisma.lead.count({
          where: { created_at: { gte: startOfToday } },
        }),
        prisma.lead.count({
          where: { created_at: { gte: startOfWeek } },
        }),
      ]);

    const conversionRate =
      totalSubmissions > 0
        ? ((totalLeads / totalSubmissions) * 100).toFixed(1)
        : "0.0";

    return NextResponse.json({
      totalLeads,
      totalSubmissions,
      conversionRate: `${conversionRate}%`,
      leadsToday,
      leadsThisWeek,
    });
  } catch (error) {
    console.error("[admin/stats] Fetch failed:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
