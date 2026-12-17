import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const metrics = await prisma.skuChannelMetric.findMany({
      orderBy: [{ availabilityPct: "asc" }, { dailyAdSpend: "desc" }],
    });
    return NextResponse.json({ metrics });
  } catch (error) {
    console.error("GET /api/ads-intelligence error:", error);
    return NextResponse.json({ error: "Failed to fetch ads intelligence" }, { status: 500 });
  }
}

export async function POST() {
  try {
    const metrics = await prisma.skuChannelMetric.findMany();
    let flaggedCount = 0;

    for (const metric of metrics) {
      // Simulate fresh live pincode/price scrape jitter
      const delta = Math.floor(Math.random() * 11) - 5; // -5% to +5%
      const nextAvailability = Math.max(4, Math.min(100, metric.availabilityPct + delta));
      const nextStockStatus =
        nextAvailability < 20 ? "OOS" : nextAvailability < 40 ? "LOW_STOCK" : "IN_STOCK";

      await prisma.skuChannelMetric.update({
        where: { id: metric.id },
        data: {
          availabilityPct: nextAvailability,
          stockStatus: nextStockStatus,
          lastScrapedAt: new Date(),
        },
      });

      if (nextAvailability < 35 && metric.adStatus === "ACTIVE") {
        flaggedCount++;
        const existingPending = await prisma.approvalRequest.findFirst({
          where: {
            targetEntity: metric.skuCode,
            actionType: "PAUSE_AD",
            status: "PENDING",
          },
        });

        if (!existingPending) {
          await prisma.approvalRequest.create({
            data: {
              title: `Pause ${metric.channel} Ads for ${metric.skuCode} (${nextAvailability}% stock)`,
              description: `Live Q-Commerce scrape detected ${nextAvailability}% dark-store availability in ${metric.region} while spending ₹${metric.dailyAdSpend.toLocaleString("en-IN")}/day.`,
              agentSlug: "oos-ad-guard-agent",
              actionType: "PAUSE_AD",
              financialImpact: metric.dailyAdSpend,
              riskLevel: "HIGH",
              targetEntity: metric.skuCode,
              payloadJson: JSON.stringify({
                skuCode: metric.skuCode,
                channel: metric.channel,
                region: metric.region,
                newAdStatus: "PAUSED_OOS",
              }),
              status: "PENDING",
            },
          });
        }
      }
    }

    await prisma.auditLog.create({
      data: {
        actor: "Competitor Price & Share-of-Search Agent",
        actorType: "AGENT",
        action: "LIVE_SCRAPE_COMPLETED",
        entityType: "SKU_AD",
        entityId: "ALL_CHANNELS",
        summary: `Completed live pincode stock & pricing scrape across ${metrics.length} SKU-channel pairs. Flagged ${flaggedCount} low-stock active ad campaigns.`,
      },
    });

    const updated = await prisma.skuChannelMetric.findMany({
      orderBy: [{ availabilityPct: "asc" }, { dailyAdSpend: "desc" }],
    });

    return NextResponse.json({ metrics: updated, flaggedCount });
  } catch (error) {
    console.error("POST /api/ads-intelligence error:", error);
    return NextResponse.json({ error: "Failed to run live scrape" }, { status: 500 });
  }
}
