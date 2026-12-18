import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const forecasts = await prisma.inventoryForecast.findMany({
      orderBy: { daysOfCover: "asc" },
    });
    return NextResponse.json({ forecasts });
  } catch (error) {
    console.error("GET /api/inventory error:", error);
    return NextResponse.json({ error: "Failed to fetch inventory forecasts" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { id } = await req.json();
    const forecast = await prisma.inventoryForecast.findUnique({ where: { id } });
    if (!forecast) {
      return NextResponse.json({ error: "Forecast not found" }, { status: 404 });
    }

    const qty = forecast.suggestedOrderQty > 0 ? forecast.suggestedOrderQty : 250;
    const poAmount = qty * forecast.unitCost;
    const poNumber = `${forecast.channel.slice(0, 2).toUpperCase()}-REP-${Math.floor(1000 + Math.random() * 9000)}`;

    const po = await prisma.purchaseOrder.create({
      data: {
        poNumber,
        channel: forecast.channel,
        warehouse: forecast.hub,
        skuCount: 1,
        totalUnitsOrdered: qty,
        poAmount,
        status: "INGESTED",
        erpSyncStatus: "PENDING",
        erpTarget: "Tally Prime",
        lineItemsJson: JSON.stringify([
          { sku: forecast.skuCode, name: forecast.productName, ordered: qty, grn: 0, unitPrice: forecast.unitCost },
        ]),
        rawSource: "AI Inventory Replenishment Planner",
        dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
      },
    });

    const updated = await prisma.inventoryForecast.update({
      where: { id },
      data: { status: "PO_DRAFTED" },
    });

    await prisma.approvalRequest.create({
      data: {
        title: `Approve Replenishment PO #${poNumber} (${qty} units of ${forecast.skuCode})`,
        description: `${forecast.channel} (${forecast.hub}) has only ${forecast.daysOfCover} days of cover left. AI Planner drafted ₹${poAmount.toLocaleString("en-IN")} replenishment PO.`,
        agentSlug: "po-parser-agent",
        actionType: "SYNC_ERP",
        financialImpact: poAmount,
        riskLevel: poAmount > 150000 ? "HIGH" : "MEDIUM",
        targetEntity: poNumber,
        payloadJson: JSON.stringify({ poNumber, erpTarget: "Tally Prime" }),
        status: "PENDING",
      },
    });

    await prisma.auditLog.create({
      data: {
        actor: "AI Inventory Replenishment Planner",
        actorType: "AGENT",
        action: "REPLENISHMENT_PO_DRAFTED",
        entityType: "PURCHASE_ORDER",
        entityId: poNumber,
        summary: `Drafted replenishment PO #${poNumber} (${qty} units, ₹${poAmount.toLocaleString("en-IN")}) for ${forecast.hub}.`,
      },
    });

    return NextResponse.json({ forecast: updated, po });
  } catch (error) {
    console.error("POST /api/inventory error:", error);
    return NextResponse.json({ error: "Failed to draft replenishment PO" }, { status: 500 });
  }
}
