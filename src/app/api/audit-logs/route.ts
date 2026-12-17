import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const actorType = req.nextUrl.searchParams.get("actorType");
    const entityType = req.nextUrl.searchParams.get("entityType");

    const logs = await prisma.auditLog.findMany({
      where: {
        ...(actorType && actorType !== "ALL" ? { actorType } : {}),
        ...(entityType && entityType !== "ALL" ? { entityType } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ logs });
  } catch (error) {
    console.error("GET /api/audit-logs error:", error);
    return NextResponse.json({ error: "Failed to fetch audit logs" }, { status: 500 });
  }
}
