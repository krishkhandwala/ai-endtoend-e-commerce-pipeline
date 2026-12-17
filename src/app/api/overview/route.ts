import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [
      purchaseOrders,
      skuMetrics,
      agents,
      approvals,
      integrations,
      recentLogs,
    ] = await Promise.all([
      prisma.purchaseOrder.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.skuChannelMetric.findMany({ orderBy: { availabilityPct: "asc" } }),
      prisma.agentDefinition.findMany({ orderBy: { runsCount: "desc" } }),
      prisma.approvalRequest.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.integration.findMany({ orderBy: { name: "asc" } }),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 12 }),
    ]);

    const totalPoValue = purchaseOrders.reduce((sum, po) => sum + po.poAmount, 0);
    const totalDiscrepancy = purchaseOrders.reduce((sum, po) => sum + po.discrepancyAmount, 0);
    const pendingApprovals = approvals.filter((a) => a.status === "PENDING");
    const activeAgents = agents.filter((a) => a.status === "ACTIVE").length;
    const totalSavings = agents.reduce((sum, a) => sum + a.savingsGenerated, 0);
    const oosBurningSpend = skuMetrics
      .filter((s) => s.availabilityPct < 35 && s.adStatus === "ACTIVE")
      .reduce((sum, s) => sum + s.dailyAdSpend, 0);
    const connectedIntegrations = integrations.filter((i) => i.status === "CONNECTED").length;

    return NextResponse.json({
      kpis: {
        totalPoValue,
        totalDiscrepancy,
        pendingApprovalsCount: pendingApprovals.length,
        activeAgents,
        totalAgents: agents.length,
        totalSavings,
        oosBurningSpend,
        connectedIntegrations,
        totalIntegrations: integrations.length,
      },
      pendingApprovals: pendingApprovals.slice(0, 5),
      recentLogs,
      oosAlerts: skuMetrics.filter((s) => s.availabilityPct < 35),
      discrepancyPos: purchaseOrders.filter((p) => p.discrepancyAmount > 0),
    });
  } catch (error) {
    console.error("GET /api/overview error:", error);
    return NextResponse.json({ error: "Failed to load overview metrics" }, { status: 500 });
  }
}
