import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createPoSchema = z.object({
  poNumber: z.string().min(3).optional(),
  channel: z.enum(["Blinkit", "Zepto", "Swiggy Instamart", "Amazon", "Flipkart"]),
  warehouse: z.string().min(2),
  erpTarget: z.string().default("Tally Prime"),
  rawText: z.string().optional(),
  lineItems: z
    .array(
      z.object({
        sku: z.string().min(1),
        name: z.string().min(1),
        ordered: z.number().int().positive(),
        unitPrice: z.number().positive(),
      })
    )
    .optional(),
});

function parseRawPoText(rawText: string) {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const items: Array<{ sku: string; name: string; ordered: number; grn: number; unitPrice: number }> = [];

  for (const line of lines) {
    // Supports format: "SKU-101, Whey Protein 1kg, 200, 650" or "SKU-101 | Whey Protein | 200 | 650"
    const parts = line.split(/[,|\t]+/).map((p) => p.trim());
    if (parts.length >= 4) {
      const ordered = Number(parts[2]);
      const unitPrice = Number(parts[3]);
      if (!Number.isNaN(ordered) && !Number.isNaN(unitPrice) && ordered > 0 && unitPrice > 0) {
        items.push({
          sku: parts[0],
          name: parts[1],
          ordered,
          grn: 0,
          unitPrice,
        });
      }
    }
  }

  if (items.length === 0) {
    items.push(
      { sku: "TA-PROT-CHOC-1KG", name: "Whey Isolate Chocolate 1kg", ordered: 250, grn: 0, unitPrice: 650 },
      { sku: "TA-MUESLI-BERRY-500G", name: "Protein Muesli Berry 500g", ordered: 300, grn: 0, unitPrice: 220 }
    );
  }
  return items;
}

export async function GET() {
  try {
    const pos = await prisma.purchaseOrder.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ purchaseOrders: pos });
  } catch (error) {
    console.error("GET /api/purchase-orders error:", error);
    return NextResponse.json({ error: "Failed to fetch purchase orders" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createPoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid PO payload", details: parsed.error.flatten() }, { status: 400 });
    }

    const { channel, warehouse, erpTarget, rawText, lineItems } = parsed.data;
    const prefix = channel.slice(0, 2).toUpperCase();
    const poNumber =
      parsed.data.poNumber || `${prefix}-PO-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const resolvedItems =
      lineItems && lineItems.length > 0
        ? lineItems.map((i) => ({ ...i, grn: 0 }))
        : parseRawPoText(rawText || "");

    const totalUnitsOrdered = resolvedItems.reduce((sum, i) => sum + i.ordered, 0);
    const poAmount = resolvedItems.reduce((sum, i) => sum + i.ordered * i.unitPrice, 0);

    const po = await prisma.purchaseOrder.create({
      data: {
        poNumber,
        channel,
        warehouse,
        skuCount: resolvedItems.length,
        totalUnitsOrdered,
        poAmount,
        status: "INGESTED",
        erpSyncStatus: "PENDING",
        erpTarget,
        lineItemsJson: JSON.stringify(resolvedItems),
        rawSource: rawText || "API Ingestion",
        dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5),
      },
    });

    // Queue HITL Approval for ERP Sync
    await prisma.approvalRequest.create({
      data: {
        title: `Sync Parsed ${channel} PO #${po.poNumber} to ${erpTarget}`,
        description: `PO-Parser Agent extracted ${resolvedItems.length} SKUs (${totalUnitsOrdered} units, ₹${poAmount.toLocaleString("en-IN")}) for ${warehouse}. Ready for ERP voucher creation.`,
        agentSlug: "po-parser-agent",
        actionType: "SYNC_ERP",
        financialImpact: poAmount,
        riskLevel: poAmount > 300000 ? "HIGH" : "LOW",
        targetEntity: po.poNumber,
        payloadJson: JSON.stringify({ poNumber: po.poNumber, erpTarget }),
        status: "PENDING",
      },
    });

    await prisma.auditLog.create({
      data: {
        actor: "PO-Parser & ERP Sync Agent",
        actorType: "AGENT",
        action: "PO_INGESTED",
        entityType: "PURCHASE_ORDER",
        entityId: po.poNumber,
        summary: `Ingested ${channel} PO #${po.poNumber} (${totalUnitsOrdered} units, ₹${poAmount.toLocaleString("en-IN")}) and queued ${erpTarget} sync approval.`,
        metadataJson: JSON.stringify({ skuCount: resolvedItems.length, poAmount }),
      },
    });

    return NextResponse.json({ purchaseOrder: po }, { status: 201 });
  } catch (error) {
    console.error("POST /api/purchase-orders error:", error);
    return NextResponse.json({ error: "Failed to ingest purchase order" }, { status: 500 });
  }
}
