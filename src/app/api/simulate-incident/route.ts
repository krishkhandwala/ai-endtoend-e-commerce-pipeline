import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const poNumber = `BL-PO-2026-${suffix}`;

    // 1. Create a real short-supply Purchase Order
    const po = await prisma.purchaseOrder.create({
      data: {
        poNumber,
        channel: "Blinkit",
        warehouse: "BLR-Indiranagar-Pod-11",
        skuCount: 2,
        totalUnitsOrdered: 600,
        totalUnitsGrn: 480,
        poAmount: 276000,
        grnAmount: 220800,
        invoicedAmount: 276000,
        payoutAmount: 220800,
        discrepancyAmount: 55200,
        status: "DISCREPANCY",
        erpSyncStatus: "SYNCED",
        erpTarget: "Tally Prime",
        dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
        lineItemsJson: JSON.stringify([
          { sku: "TA-PROT-CHOC-1KG", name: "Whey Isolate Chocolate 1kg", ordered: 300, grn: 220, unitPrice: 650 },
          { sku: "TA-MUESLI-BERRY-500G", name: "Protein Muesli Berry 500g", ordered: 300, grn: 260, unitPrice: 270 },
        ]),
      },
    });

    // 2. Drop a SKU to OOS while Ad is ACTIVE
    await prisma.skuChannelMetric.updateMany({
      where: { skuCode: "TA-MUESLI-BERRY-500G", channel: "Zepto" },
      data: {
        availabilityPct: 14,
        stockStatus: "OOS",
        adStatus: "ACTIVE",
        lastScrapedAt: new Date(),
      },
    });

    // 3. Queue HITL Approval for Short-Supply Claim
    await prisma.approvalRequest.create({
      data: {
        title: `Raise ₹55,200 Short-Supply Claim on Blinkit PO #${poNumber}`,
        description: `Live incident detected: 120 missing units between Tally invoice (600) and Blinkit GRN (480) at BLR-Indiranagar-Pod-11. Signed POD attached.`,
        agentSlug: "reconciliation-claims-agent",
        actionType: "RAISE_CLAIM",
        financialImpact: 55200,
        riskLevel: "HIGH",
        targetEntity: poNumber,
        payloadJson: JSON.stringify({ poNumber, claimAmount: 55200, newStatus: "CLAIM_RAISED" }),
        status: "PENDING",
      },
    });

    // 4. Write Immutable Audit Trace
    await prisma.auditLog.create({
      data: {
        actor: "COMMERCEOS Incident Orchestrator",
        actorType: "AGENT",
        action: "INCIDENT_DETECTED",
        entityType: "PURCHASE_ORDER",
        entityId: poNumber,
        summary: `Detected live short-supply shock on ${poNumber} (₹55,200 gap) & Zepto OOS spike (14% stock). Queued HITL approvals.`,
      },
    });

    return NextResponse.json({
      ok: true,
      poNumber: po.poNumber,
      message: `Simulated live shock: Created Blinkit PO #${poNumber} (₹55,200 short-supply) & dropped Zepto SKU to 14% OOS. HITL approval queued!`,
    });
  } catch (error) {
    console.error("POST /api/simulate-incident error:", error);
    return NextResponse.json({ error: "Failed to simulate incident" }, { status: 500 });
  }
}
