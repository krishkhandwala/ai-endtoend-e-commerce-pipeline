import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseCsv, pickField, toNumber } from "@/lib/csv";

export async function POST(req: NextRequest) {
  try {
    const { csvText, type, clearExisting } = await req.json();
    if (!csvText || typeof csvText !== "string") {
      return NextResponse.json({ error: "CSV content is required" }, { status: 400 });
    }

    const { rows } = parseCsv(csvText);
    if (rows.length === 0) {
      return NextResponse.json({ error: "No valid data rows found in CSV" }, { status: 400 });
    }

    if (type === "PURCHASE_ORDERS") {
      if (clearExisting) {
        await prisma.purchaseOrder.deleteMany({});
      }

      const policy = await prisma.rulePolicy.findUnique({ where: { slug: "po-discrepancy-claim-min" } });
      const minClaim = policy?.threshold ?? 2500;

      let imported = 0;
      let discrepanciesFound = 0;
      let totalDiscrepancyInr = 0;

      for (const row of rows) {
        const poNumber =
          pickField(row, ["po_number", "poNumber", "PO Number", "PO #", "Order ID"]) ||
          `CSV-PO-${Math.floor(10000 + Math.random() * 90000)}`;
        const channel = pickField(row, ["channel", "Channel", "Marketplace", "Platform"]) || "Blinkit";
        const warehouse = pickField(row, ["warehouse", "Warehouse", "Hub", "FC", "Location"]) || "Default-Hub";
        const sku = pickField(row, ["sku", "SKU", "sku_code", "SKU Code"]) || "SKU-IMPORTED";
        const productName = pickField(row, ["product_name", "Product", "Item", "Description"]) || sku;
        const ordered = Math.max(1, Math.round(toNumber(pickField(row, ["ordered_qty", "ordered", "Qty Ordered", "Quantity", "Units"]), 100)));
        const grn = Math.max(0, Math.round(toNumber(pickField(row, ["grn_qty", "grn", "Received Qty", "GRN", "Delivered"]), ordered)));
        const unitPrice = Math.max(1, toNumber(pickField(row, ["unit_price", "rate", "Unit Price", "Price", "MRP"]), 100));
        const erpTarget = pickField(row, ["erp", "ERP", "erp_target"]) || "Tally Prime";

        const poAmount = ordered * unitPrice;
        const grnAmount = grn * unitPrice;
        const discrepancyAmount = Math.max(0, poAmount - grnAmount);
        const status = discrepancyAmount > 0 ? "DISCREPANCY" : grn > 0 ? "MATCHED" : "INGESTED";

        await prisma.purchaseOrder.upsert({
          where: { poNumber },
          update: {
            channel,
            warehouse,
            totalUnitsOrdered: ordered,
            totalUnitsGrn: grn,
            poAmount,
            grnAmount,
            invoicedAmount: poAmount,
            payoutAmount: grnAmount,
            discrepancyAmount,
            status,
            erpTarget,
            lineItemsJson: JSON.stringify([{ sku, name: productName, ordered, grn, unitPrice }]),
            rawSource: "CSV Upload",
          },
          create: {
            poNumber,
            channel,
            warehouse,
            skuCount: 1,
            totalUnitsOrdered: ordered,
            totalUnitsGrn: grn,
            poAmount,
            grnAmount,
            invoicedAmount: poAmount,
            payoutAmount: grnAmount,
            discrepancyAmount,
            status,
            erpSyncStatus: "PENDING",
            erpTarget,
            lineItemsJson: JSON.stringify([{ sku, name: productName, ordered, grn, unitPrice }]),
            rawSource: "CSV Upload",
            dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5),
          },
        });

        imported++;
        if (discrepancyAmount >= minClaim) {
          discrepanciesFound++;
          totalDiscrepancyInr += discrepancyAmount;
          const exists = await prisma.approvalRequest.findFirst({
            where: { targetEntity: poNumber, actionType: "RAISE_CLAIM", status: "PENDING" },
          });
          if (!exists) {
            await prisma.approvalRequest.create({
              data: {
                title: `Raise ₹${discrepancyAmount.toLocaleString("en-IN")} Short-Supply Claim on ${channel} PO #${poNumber}`,
                description: `CSV Import 3-Way Match: Ordered ${ordered} units vs GRN ${grn} units (${ordered - grn} short) at ₹${unitPrice}/unit.`,
                agentSlug: "reconciliation-claims-agent",
                actionType: "RAISE_CLAIM",
                financialImpact: discrepancyAmount,
                riskLevel: discrepancyAmount > 25000 ? "HIGH" : "MEDIUM",
                targetEntity: poNumber,
                payloadJson: JSON.stringify({ poNumber, claimAmount: discrepancyAmount, newStatus: "CLAIM_RAISED" }),
                status: "PENDING",
              },
            });
          }
        }
      }

      await prisma.auditLog.create({
        data: {
          actor: "Ops Lead (CSV Import)",
          actorType: "HUMAN",
          action: "CSV_PO_IMPORTED",
          entityType: "PURCHASE_ORDER",
          entityId: `${imported}_ROWS`,
          summary: `Imported ${imported} Purchase Orders from CSV. Flagged ${discrepanciesFound} short-supply claims worth ₹${totalDiscrepancyInr.toLocaleString("en-IN")}.`,
        },
      });

      return NextResponse.json({
        ok: true,
        imported,
        flaggedCount: discrepanciesFound,
        totalImpactInr: totalDiscrepancyInr,
        message: `Imported ${imported} POs. Detected ${discrepanciesFound} claimable discrepancies (₹${totalDiscrepancyInr.toLocaleString("en-IN")}) and queued HITL approvals.`,
      });
    }

    if (type === "ADS_INVENTORY") {
      if (clearExisting) {
        await prisma.skuChannelMetric.deleteMany({});
      }

      const policy = await prisma.rulePolicy.findUnique({ where: { slug: "oos-ad-pause-threshold" } });
      const oosThreshold = policy?.threshold ?? 35;

      let imported = 0;
      let oosFlagged = 0;
      let dailySpendAtRisk = 0;

      for (const row of rows) {
        const skuCode = pickField(row, ["sku", "sku_code", "SKU", "SKU Code"]) || `SKU-${imported + 1}`;
        const productName = pickField(row, ["product_name", "Product", "Title", "Name"]) || skuCode;
        const channel = pickField(row, ["channel", "Channel", "Marketplace", "Platform"]) || "Blinkit";
        const region = pickField(row, ["region", "Region", "City", "Hub"]) || "Bengaluru";
        const availabilityPct = Math.min(100, Math.max(0, toNumber(pickField(row, ["availability_pct", "availability", "Stock %", "Availability"]), 50)));
        const dailyAdSpend = Math.max(0, toNumber(pickField(row, ["daily_ad_spend", "ad_spend", "Ad Spend", "Daily Spend", "Spend"]), 0));
        const roas = Math.max(0, toNumber(pickField(row, ["roas", "ROAS"]), 2.5));
        const brandPrice = Math.max(1, toNumber(pickField(row, ["brand_price", "price", "Price", "Selling Price"]), 499));
        const competitorPrice = Math.max(1, toNumber(pickField(row, ["competitor_price", "Comp Price"]), brandPrice));
        const competitorName = pickField(row, ["competitor_name", "Competitor"]) || "Category Leader";
        const searchRank = Math.max(1, Math.round(toNumber(pickField(row, ["search_rank", "rank", "Rank"]), 5)));
        const stockStatus = availabilityPct < 20 ? "OOS" : availabilityPct < 40 ? "LOW_STOCK" : "IN_STOCK";

        await prisma.skuChannelMetric.upsert({
          where: { skuCode_channel_region: { skuCode, channel, region } },
          update: {
            productName,
            availabilityPct,
            stockStatus,
            dailyAdSpend,
            roas,
            brandPrice,
            competitorName,
            competitorPrice,
            searchRank,
            lastScrapedAt: new Date(),
          },
          create: {
            skuCode,
            productName,
            channel,
            region,
            availabilityPct,
            stockStatus,
            dailyAdSpend,
            roas,
            adStatus: "ACTIVE",
            searchRank,
            brandPrice,
            competitorName,
            competitorPrice,
            buyBoxWon: brandPrice <= competitorPrice,
          },
        });

        imported++;
        if (availabilityPct < oosThreshold && dailyAdSpend > 0) {
          oosFlagged++;
          dailySpendAtRisk += dailyAdSpend;
          const exists = await prisma.approvalRequest.findFirst({
            where: { targetEntity: skuCode, actionType: "PAUSE_AD", status: "PENDING" },
          });
          if (!exists) {
            await prisma.approvalRequest.create({
              data: {
                title: `Pause ${channel} Ads for ${skuCode} (${availabilityPct}% stock in ${region})`,
                description: `CSV Import OOS Guard: ${productName} is at ${availabilityPct}% availability (below ${oosThreshold}% policy) while spending ₹${dailyAdSpend.toLocaleString("en-IN")}/day.`,
                agentSlug: "oos-ad-guard-agent",
                actionType: "PAUSE_AD",
                financialImpact: dailyAdSpend,
                riskLevel: "HIGH",
                targetEntity: skuCode,
                payloadJson: JSON.stringify({ skuCode, channel, region, newAdStatus: "PAUSED_OOS" }),
                status: "PENDING",
              },
            });
          }
        }
      }

      await prisma.auditLog.create({
        data: {
          actor: "Ops Lead (CSV Import)",
          actorType: "HUMAN",
          action: "CSV_ADS_IMPORTED",
          entityType: "SKU_AD",
          entityId: `${imported}_SKUS`,
          summary: `Imported ${imported} SKU-Channel rows from CSV. Flagged ${oosFlagged} OOS/low-stock campaigns burning ₹${dailySpendAtRisk.toLocaleString("en-IN")}/day.`,
        },
      });

      return NextResponse.json({
        ok: true,
        imported,
        flaggedCount: oosFlagged,
        totalImpactInr: dailySpendAtRisk,
        message: `Imported ${imported} SKUs. Flagged ${oosFlagged} low-stock campaigns burning ₹${dailySpendAtRisk.toLocaleString("en-IN")}/day.`,
      });
    }

    return NextResponse.json({ error: "Unsupported import type" }, { status: 400 });
  } catch (error) {
    console.error("POST /api/import error:", error);
    return NextResponse.json({ error: "Failed to import CSV" }, { status: 500 });
  }
}
