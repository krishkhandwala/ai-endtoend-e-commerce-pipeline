import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [pos, skus, shipments, agents] = await Promise.all([
      prisma.purchaseOrder.findMany(),
      prisma.skuChannelMetric.findMany(),
      prisma.courierShipment.findMany(),
      prisma.agentDefinition.findMany(),
    ]);

    const channels = ["Blinkit", "Zepto", "Swiggy Instamart", "Amazon", "Flipkart"];
    const channelBreakdown = channels.map((channel) => {
      const chPos = pos.filter((p) => p.channel === channel);
      const chSkus = skus.filter((s) => s.channel === channel);
      const gmv = chPos.reduce((s, p) => s + p.poAmount, 0);
      const leakage = chPos.reduce((s, p) => s + p.discrepancyAmount, 0);
      const dailyAdSpend = chSkus.reduce((s, k) => s + k.dailyAdSpend, 0);
      const avgAvailability =
        chSkus.length > 0
          ? Math.round(chSkus.reduce((s, k) => s + k.availabilityPct, 0) / chSkus.length)
          : 100;
      const netMarginPct = gmv > 0 ? Math.max(12, Math.round(((gmv - leakage - dailyAdSpend * 7) / gmv) * 100)) : 0;

      return { channel, gmv, leakage, dailyAdSpend, avgAvailability, netMarginPct };
    });

    const totalGmv = pos.reduce((s, p) => s + p.poAmount, 0);
    const totalLeakage = pos.reduce((s, p) => s + p.discrepancyAmount, 0);
    const totalSavings = agents.reduce((s, a) => s + a.savingsGenerated, 0);
    const ndrAtRisk = shipments
      .filter((s) => s.status === "NDR_FLAGGED")
      .reduce((sum, s) => sum + s.orderValue, 0);

    // 14-day synthetic-anchored trend series based on live totals
    const trend = Array.from({ length: 14 }, (_, idx) => {
      const day = idx + 1;
      const factor = 0.72 + (idx / 13) * 0.35 + ((idx % 3) * 0.04);
      return {
        label: `D-${14 - day}`,
        gmv: Math.round((totalGmv / 14) * factor),
        saved: Math.round((totalSavings / 30) * factor),
      };
    });

    return NextResponse.json({
      summary: { totalGmv, totalLeakage, totalSavings, ndrAtRisk },
      channelBreakdown,
      trend,
    });
  } catch (error) {
    console.error("GET /api/analytics error:", error);
    return NextResponse.json({ error: "Failed to load analytics" }, { status: 500 });
  }
}
