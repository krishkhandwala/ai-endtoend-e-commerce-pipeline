import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toCsv } from "@/lib/csv";

export async function GET(req: NextRequest) {
  const type = req.nextUrl.searchParams.get("type") || "claims";

  if (type === "template-po") {
    const csv = toCsv(
      ["po_number", "channel", "warehouse", "sku", "product_name", "ordered_qty", "grn_qty", "unit_price", "erp"],
      [
        ["BL-PO-2026-1001", "Blinkit", "BLR-Whitefield-Pod-01", "SKU-WHEY-1KG", "Whey Protein 1kg", 500, 420, 650, "Tally Prime"],
        ["ZP-PO-2026-1002", "Zepto", "MUM-Andheri-Hub-04", "SKU-OATS-500G", "Protein Oats 500g", 300, 300, 240, "SAP Business One"],
      ]
    );
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="commerceos-po-template.csv"',
      },
    });
  }

  if (type === "template-ads") {
    const csv = toCsv(
      ["sku_code", "product_name", "channel", "region", "availability_pct", "daily_ad_spend", "roas", "brand_price", "competitor_name", "competitor_price", "search_rank"],
      [
        ["SKU-WHEY-1KG", "Whey Protein 1kg", "Blinkit", "Bengaluru", 15, 16000, 1.1, 2199, "Competitor A", 2099, 12],
        ["SKU-OATS-500G", "Protein Oats 500g", "Zepto", "Mumbai", 88, 9500, 4.4, 349, "Competitor B", 379, 2],
      ]
    );
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="commerceos-ads-stock-template.csv"',
      },
    });
  }

  if (type === "claims") {
    const pos = await prisma.purchaseOrder.findMany({
      where: { discrepancyAmount: { gt: 0 } },
      orderBy: { discrepancyAmount: "desc" },
    });
    const csv = toCsv(
      ["PO Number", "Channel", "Warehouse", "Units Ordered", "Units GRN", "Short Units", "PO Amount (INR)", "GRN Amount (INR)", "Claim Amount (INR)", "Status", "ERP Target"],
      pos.map((p) => [
        p.poNumber,
        p.channel,
        p.warehouse,
        p.totalUnitsOrdered,
        p.totalUnitsGrn,
        p.totalUnitsOrdered - p.totalUnitsGrn,
        p.poAmount,
        p.grnAmount,
        p.discrepancyAmount,
        p.status,
        p.erpTarget,
      ])
    );
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="short-supply-dispute-claims.csv"',
      },
    });
  }

  if (type === "ad-pause") {
    const skus = await prisma.skuChannelMetric.findMany({
      where: { availabilityPct: { lt: 35 } },
      orderBy: { dailyAdSpend: "desc" },
    });
    const csv = toCsv(
      ["SKU Code", "Product Name", "Channel", "Region", "Availability %", "Stock Status", "Daily Ad Spend (INR)", "ROAS", "Current Ad Status", "Recommended Action"],
      skus.map((s) => [
        s.skuCode,
        s.productName,
        s.channel,
        s.region,
        s.availabilityPct,
        s.stockStatus,
        s.dailyAdSpend,
        s.roas,
        s.adStatus,
        s.adStatus === "PAUSED_OOS" ? "KEEP_PAUSED" : "PAUSE_IMMEDIATELY",
      ])
    );
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="oos-ad-pause-action-list.csv"',
      },
    });
  }

  // Full PO Ledger
  const allPos = await prisma.purchaseOrder.findMany({ orderBy: { createdAt: "desc" } });
  const csv = toCsv(
    ["PO Number", "Channel", "Warehouse", "Units Ordered", "Units GRN", "PO Amount", "Discrepancy", "Status", "ERP Sync"],
    allPos.map((p) => [
      p.poNumber,
      p.channel,
      p.warehouse,
      p.totalUnitsOrdered,
      p.totalUnitsGrn,
      p.poAmount,
      p.discrepancyAmount,
      p.status,
      p.erpSyncStatus,
    ])
  );
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="reconciled-po-ledger.csv"',
    },
  });
}
