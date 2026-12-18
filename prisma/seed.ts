import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding COMMERCEOS Agentic Commerce Platform database...");

  // 1. Integrations (Existing Stack Connectors)
  const integrations = [
    {
      slug: "tally-prime",
      name: "Tally Prime",
      category: "ERP",
      description: "Automated voucher posting, PO-to-Invoice sync, and GST reconciliation.",
      status: "CONNECTED",
      accessScope: "Write: Sales Vouchers, Read: Ledger Balances",
      recordsSynced: 1428,
      lastSyncAt: new Date(Date.now() - 1000 * 60 * 6),
    },
    {
      slug: "sap-b1",
      name: "SAP Business One",
      category: "ERP",
      description: "Enterprise ERP inventory allocation, GRN matching, and payout journals.",
      status: "CONNECTED",
      accessScope: "Read/Write: Purchase Orders & GRN",
      recordsSynced: 892,
      lastSyncAt: new Date(Date.now() - 1000 * 60 * 14),
    },
    {
      slug: "shopify",
      name: "Shopify Plus",
      category: "OMS",
      description: "D2C storefront orders, SKU catalog, and inventory webhook ingestion.",
      status: "CONNECTED",
      accessScope: "Read: Orders & Inventory, Write: Fulfillments",
      recordsSynced: 5340,
      lastSyncAt: new Date(Date.now() - 1000 * 60 * 3),
    },
    {
      slug: "unicommerce",
      name: "Unicommerce OMS",
      category: "OMS",
      description: "Multi-warehouse dispatch, manifest generation, and NDR/RTO tracking.",
      status: "CONNECTED",
      accessScope: "Read: Shipments & Returns",
      recordsSynced: 3120,
      lastSyncAt: new Date(Date.now() - 1000 * 60 * 9),
    },
    {
      slug: "blinkit",
      name: "Blinkit Partner Portal",
      category: "QCOMMERCE",
      description: "Dark-store PO ingestion, GRN reconciliation, and live pincode stock/ad guard.",
      status: "CONNECTED",
      accessScope: "Read: POs & Dark-Store Stock, Write: Ad Pause (HITL)",
      recordsSynced: 2145,
      lastSyncAt: new Date(Date.now() - 1000 * 60 * 2),
    },
    {
      slug: "zepto",
      name: "Zepto Brand Portal",
      category: "QCOMMERCE",
      description: "Automated PO parsing, short-supply claim filing, and OOS ad protection.",
      status: "CONNECTED",
      accessScope: "Read: POs & Inventory, Write: Claims & Ads (HITL)",
      recordsSynced: 1870,
      lastSyncAt: new Date(Date.now() - 1000 * 60 * 5),
    },
    {
      slug: "amazon-in",
      name: "Amazon Seller Central",
      category: "MARKETPLACE",
      description: "FBA shipment reconciliation, buy-box monitoring, and Sponsored Ads guard.",
      status: "CONNECTED",
      accessScope: "Read: Orders & Settlements, Write: Campaign Status (HITL)",
      recordsSynced: 4210,
      lastSyncAt: new Date(Date.now() - 1000 * 60 * 11),
    },
    {
      slug: "whatsapp-business",
      name: "WhatsApp Business",
      category: "TOUCHPOINT",
      description: "Instant human-in-the-loop approval prompts and daily 8 AM ops briefs.",
      status: "CONNECTED",
      accessScope: "Write: Approved Ops Alerts & HITL Prompts",
      recordsSynced: 612,
      lastSyncAt: new Date(Date.now() - 1000 * 60 * 1),
    },
    {
      slug: "google-sheets",
      name: "Google Sheets",
      category: "TOUCHPOINT",
      description: "Bi-directional sync for finance reconciliation sheets and SKU pricing trackers.",
      status: "CONNECTED",
      accessScope: "Read/Write: Designated Ops Spreadsheets",
      recordsSynced: 940,
      lastSyncAt: new Date(Date.now() - 1000 * 60 * 18),
    },
    {
      slug: "zoho-books",
      name: "Zoho Books",
      category: "ERP",
      description: "Alternative accounting ledger sync for regional D2C entities.",
      status: "DISCONNECTED",
      accessScope: "Not configured",
      recordsSynced: 0,
      lastSyncAt: null,
    },
  ];

  for (const item of integrations) {
    await prisma.integration.upsert({
      where: { slug: item.slug },
      update: item,
      create: item,
    });
  }

  // 2. AI Agents & SOP Workflows
  const agents = [
    {
      slug: "po-parser-agent",
      name: "PO-Parser & ERP Sync Agent",
      category: "ORDER_TO_CASH",
      description: "Ingests Purchase Orders from Blinkit, Zepto, Amazon & email attachments, validates SKU pricing against master rate cards, and prepares ERP entries.",
      status: "ACTIVE",
      schedule: "Real-time Webhook + Every 15 mins",
      requiresApproval: true,
      runsCount: 342,
      savingsGenerated: 485000,
      lastRunAt: new Date(Date.now() - 1000 * 60 * 8),
      sopStepsJson: JSON.stringify([
        "Fetch unread PO PDFs/CSVs from marketplace portals and ops@ inbox",
        "Extract PO Number, Warehouse, SKU codes, quantities, and unit rates",
        "Cross-check unit rates against Master Margin Sheet in Google Sheets",
        "Flag rate mismatches > 1.5% and queue ERP voucher creation for human approval",
      ]),
    },
    {
      slug: "reconciliation-claims-agent",
      name: "3-Way Reconciliation & Claims Agent",
      category: "ORDER_TO_CASH",
      description: "Matches PO → GRN → Invoice → Marketplace Payout to catch short-supply deductions, damaged-in-transit penalties, and missing settlements.",
      status: "ACTIVE",
      schedule: "Every 4 hours",
      requiresApproval: true,
      runsCount: 128,
      savingsGenerated: 1240000,
      lastRunAt: new Date(Date.now() - 1000 * 60 * 35),
      sopStepsJson: JSON.stringify([
        "Pull GRN receipts and settlement reports from Blinkit, Zepto, and Amazon",
        "Run 3-way match against dispatched invoices in Tally Prime / SAP",
        "Isolate short-supply or over-deduction discrepancies exceeding ₹2,500",
        "Draft dispute claim packet with POD proof and pause for Finance Lead approval",
      ]),
    },
    {
      slug: "oos-ad-guard-agent",
      name: "COMMERCEOS Ads — OOS Ad-Guard Agent",
      category: "ADS_GUARD",
      description: "Continuously monitors live dark-store & pincode stock availability across Q-Commerce and pauses ad spend the moment availability drops below threshold.",
      status: "ACTIVE",
      schedule: "Every 10 mins",
      requiresApproval: true,
      runsCount: 1184,
      savingsGenerated: 892000,
      lastRunAt: new Date(Date.now() - 1000 * 60 * 4),
      sopStepsJson: JSON.stringify([
        "Scrape dark-store availability across top 150 pincodes on Blinkit, Zepto & Instamart",
        "Cross-reference active Sponsored Product campaigns with SKU availability",
        "Identify SKUs with < 35% availability or OOS status burning daily ad spend",
        "Queue campaign pause action for Growth Lead confirmation via WhatsApp & Dashboard",
      ]),
    },
    {
      slug: "market-scraper-agent",
      name: "Competitor Price & Share-of-Search Agent",
      category: "SCRAPER",
      description: "Scrapes live marketplace pricing, competitor discounts, buy-box ownership, and organic/sponsored search rankings across India, GCC & SEA.",
      status: "ACTIVE",
      schedule: "Every 30 mins",
      requiresApproval: false,
      runsCount: 615,
      savingsGenerated: 310000,
      lastRunAt: new Date(Date.now() - 1000 * 60 * 12),
      sopStepsJson: JSON.stringify([
        "Crawl target category keywords on Amazon, Flipkart, Blinkit, and Zepto",
        "Record brand SKU rank, competitor prices, and Buy Box winner",
        "Detect competitor price undercuts > 8% or Buy Box loss",
        "Push structured snapshot to Google Sheets and trigger WhatsApp alert",
      ]),
    },
    {
      slug: "courier-rto-agent",
      name: "Courier NDR & RTO Prevention Agent",
      category: "COURIER_RTO",
      description: "Monitors Unicommerce & courier webhooks for failed deliveries (NDR), verifies customer address via WhatsApp, and prevents avoidable RTO losses.",
      status: "ACTIVE",
      schedule: "Every 20 mins",
      requiresApproval: true,
      runsCount: 276,
      savingsGenerated: 425000,
      lastRunAt: new Date(Date.now() - 1000 * 60 * 19),
      sopStepsJson: JSON.stringify([
        "Ingest daily NDR (Non-Delivery Report) exceptions from Unicommerce",
        "Score high-risk COD orders and flag fake delivery attempts by couriers",
        "Draft WhatsApp re-confirmation message for customer outreach",
        "Wait for Ops Manager approval before dispatching customer WhatsApp blast",
      ]),
    },
  ];

  for (const agent of agents) {
    await prisma.agentDefinition.upsert({
      where: { slug: agent.slug },
      update: agent,
      create: agent,
    });
  }

  // 3. Purchase Orders (Order-to-Cash)
  const purchaseOrders = [
    {
      poNumber: "BL-PO-2026-9082",
      channel: "Blinkit",
      warehouse: "BLR-Whitefield-DarkHub-04",
      skuCount: 4,
      totalUnitsOrdered: 1200,
      totalUnitsGrn: 1030,
      poAmount: 420000,
      grnAmount: 360500,
      invoicedAmount: 420000,
      payoutAmount: 360500,
      discrepancyAmount: 59500,
      status: "DISCREPANCY",
      erpSyncStatus: "SYNCED",
      erpTarget: "Tally Prime",
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
      lineItemsJson: JSON.stringify([
        { sku: "TA-PROT-CHOC-1KG", name: "Whey Isolate Chocolate 1kg", ordered: 400, grn: 330, unitPrice: 650 },
        { sku: "TA-MUESLI-BERRY-500G", name: "Protein Muesli Berry 500g", ordered: 500, grn: 500, unitPrice: 220 },
        { sku: "TA-PB-CRUNCH-340G", name: "Unsweetened Peanut Butter 340g", ordered: 300, grn: 200, unitPrice: 165 },
      ]),
    },
    {
      poNumber: "ZP-PO-2026-4419",
      channel: "Zepto",
      warehouse: "MUM-Bhiwandi-MotherHub-02",
      skuCount: 3,
      totalUnitsOrdered: 850,
      totalUnitsGrn: 850,
      poAmount: 298500,
      grnAmount: 298500,
      invoicedAmount: 298500,
      payoutAmount: 298500,
      discrepancyAmount: 0,
      status: "MATCHED",
      erpSyncStatus: "PENDING",
      erpTarget: "SAP Business One",
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5),
      lineItemsJson: JSON.stringify([
        { sku: "TA-COLD-BREW-250ML", name: "Nitro Cold Brew Pack of 6", ordered: 450, grn: 450, unitPrice: 410 },
        { sku: "TA-BAR-ALMOND-6PK", name: "Almond Fudge Protein Bar 6pk", ordered: 400, grn: 400, unitPrice: 285 },
      ]),
    },
    {
      poNumber: "AMZ-FBA-2026-7731",
      channel: "Amazon",
      warehouse: "DEL-Manesar-FC-01",
      skuCount: 5,
      totalUnitsOrdered: 2400,
      totalUnitsGrn: 2260,
      poAmount: 785000,
      grnAmount: 739200,
      invoicedAmount: 785000,
      payoutAmount: 739200,
      discrepancyAmount: 45800,
      status: "DISCREPANCY",
      erpSyncStatus: "SYNCED",
      erpTarget: "SAP Business One",
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2),
      lineItemsJson: JSON.stringify([
        { sku: "TA-ELECTRO-LIME-30S", name: "Hydration Electrolytes Lime 30s", ordered: 1200, grn: 1060, unitPrice: 325 },
        { sku: "TA-CREATINE-250G", name: "Micronized Creatine 250g", ordered: 1200, grn: 1200, unitPrice: 329 },
      ]),
    },
    {
      poNumber: "INS-PO-2026-1190",
      channel: "Swiggy Instamart",
      warehouse: "BLR-HSR-Pod-09",
      skuCount: 2,
      totalUnitsOrdered: 600,
      totalUnitsGrn: 0,
      poAmount: 192000,
      grnAmount: 0,
      invoicedAmount: 0,
      payoutAmount: 0,
      discrepancyAmount: 0,
      status: "INGESTED",
      erpSyncStatus: "PENDING",
      erpTarget: "Tally Prime",
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 4),
      lineItemsJson: JSON.stringify([
        { sku: "TA-MUESLI-BERRY-500G", name: "Protein Muesli Berry 500g", ordered: 400, grn: 0, unitPrice: 220 },
        { sku: "TA-OATS-DARKCHOC-400G", name: "Dark Choc Overnight Oats 400g", ordered: 200, grn: 0, unitPrice: 520 },
      ]),
    },
    {
      poNumber: "FLP-PO-2026-5504",
      channel: "Flipkart",
      warehouse: "HYD-Medchal-FC-03",
      skuCount: 3,
      totalUnitsOrdered: 900,
      totalUnitsGrn: 900,
      poAmount: 315000,
      grnAmount: 315000,
      invoicedAmount: 315000,
      payoutAmount: 315000,
      discrepancyAmount: 0,
      status: "SETTLED",
      erpSyncStatus: "SYNCED",
      erpTarget: "Tally Prime",
      dueDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
      lineItemsJson: JSON.stringify([
        { sku: "TA-PB-CRUNCH-340G", name: "Unsweetened Peanut Butter 340g", ordered: 900, grn: 900, unitPrice: 350 },
      ]),
    },
  ];

  for (const po of purchaseOrders) {
    await prisma.purchaseOrder.upsert({
      where: { poNumber: po.poNumber },
      update: po,
      create: po,
    });
  }

  // 4. COMMERCEOS Ads & Q-Commerce SKU Intelligence
  const skuMetrics = [
    {
      skuCode: "TA-PROT-CHOC-1KG",
      productName: "Whey Isolate Chocolate 1kg",
      channel: "Blinkit",
      region: "Bengaluru",
      availabilityPct: 18,
      stockStatus: "OOS",
      dailyAdSpend: 18500,
      roas: 1.2,
      adStatus: "ACTIVE",
      searchRank: 14,
      brandPrice: 2199,
      competitorName: "MuscleBlaze Biozyme",
      competitorPrice: 2049,
      buyBoxWon: false,
    },
    {
      skuCode: "TA-MUESLI-BERRY-500G",
      productName: "Protein Muesli Berry 500g",
      channel: "Zepto",
      region: "Mumbai",
      availabilityPct: 24,
      stockStatus: "LOW_STOCK",
      dailyAdSpend: 12400,
      roas: 1.8,
      adStatus: "ACTIVE",
      searchRank: 6,
      brandPrice: 399,
      competitorName: "YogaBar Dark Choc",
      competitorPrice: 379,
      buyBoxWon: true,
    },
    {
      skuCode: "TA-COLD-BREW-250ML",
      productName: "Nitro Cold Brew Pack of 6",
      channel: "Blinkit",
      region: "Delhi NCR",
      availabilityPct: 92,
      stockStatus: "IN_STOCK",
      dailyAdSpend: 15200,
      roas: 4.6,
      adStatus: "ACTIVE",
      searchRank: 2,
      brandPrice: 649,
      competitorName: "Sleepy Owl Cold Brew",
      competitorPrice: 699,
      buyBoxWon: true,
    },
    {
      skuCode: "TA-ELECTRO-LIME-30S",
      productName: "Hydration Electrolytes Lime 30s",
      channel: "Amazon",
      region: "Bengaluru",
      availabilityPct: 96,
      stockStatus: "IN_STOCK",
      dailyAdSpend: 22000,
      roas: 5.1,
      adStatus: "ACTIVE",
      searchRank: 1,
      brandPrice: 549,
      competitorName: "Fast&Up Reload",
      competitorPrice: 525,
      buyBoxWon: true,
    },
    {
      skuCode: "TA-PB-CRUNCH-340G",
      productName: "Unsweetened Peanut Butter 340g",
      channel: "Swiggy Instamart",
      region: "Bengaluru",
      availabilityPct: 12,
      stockStatus: "OOS",
      dailyAdSpend: 9800,
      roas: 0.9,
      adStatus: "PAUSED_OOS",
      searchRank: 19,
      brandPrice: 249,
      competitorName: "Pintola All Natural",
      competitorPrice: 235,
      buyBoxWon: false,
    },
    {
      skuCode: "TA-BAR-ALMOND-6PK",
      productName: "Almond Fudge Protein Bar 6pk",
      channel: "Zepto",
      region: "Delhi NCR",
      availabilityPct: 84,
      stockStatus: "IN_STOCK",
      dailyAdSpend: 11000,
      roas: 3.9,
      adStatus: "ACTIVE",
      searchRank: 3,
      brandPrice: 420,
      competitorName: "The Whole Truth",
      competitorPrice: 450,
      buyBoxWon: true,
    },
  ];

  for (const sku of skuMetrics) {
    await prisma.skuChannelMetric.upsert({
      where: {
        skuCode_channel_region: {
          skuCode: sku.skuCode,
          channel: sku.channel,
          region: sku.region,
        },
      },
      update: sku,
      create: sku,
    });
  }

  // 5. Human-in-the-Loop (HITL) Approval Queue
  const existingApprovals = await prisma.approvalRequest.count();
  if (existingApprovals === 0) {
    await prisma.approvalRequest.createMany({
      data: [
        {
          title: "Pause Blinkit Sponsored Ads for TA-PROT-CHOC-1KG (82% Dark-Store OOS)",
          description:
            "OOS Ad-Guard detected only 18% pincode availability in Bengaluru while burning ₹18,500/day at 1.2x ROAS. Pausing campaign saves ~₹18,500/day until replenishment PO arrives.",
          agentSlug: "oos-ad-guard-agent",
          actionType: "PAUSE_AD",
          financialImpact: 18500,
          riskLevel: "HIGH",
          targetEntity: "TA-PROT-CHOC-1KG",
          payloadJson: JSON.stringify({
            skuCode: "TA-PROT-CHOC-1KG",
            channel: "Blinkit",
            region: "Bengaluru",
            newAdStatus: "PAUSED_OOS",
          }),
          status: "PENDING",
        },
        {
          title: "Raise ₹59,500 Short-Supply Claim on Blinkit PO #BL-PO-2026-9082",
          description:
            "3-Way Match found 170 missing units between dispatched Tally invoice (1,200 units) and Blinkit GRN (1,030 units). Signed POD attached and ready for portal dispute submission.",
          agentSlug: "reconciliation-claims-agent",
          actionType: "RAISE_CLAIM",
          financialImpact: 59500,
          riskLevel: "HIGH",
          targetEntity: "BL-PO-2026-9082",
          payloadJson: JSON.stringify({
            poNumber: "BL-PO-2026-9082",
            claimAmount: 59500,
            newStatus: "CLAIM_RAISED",
          }),
          status: "PENDING",
        },
        {
          title: "Sync Matched Zepto PO #ZP-PO-2026-4419 to SAP Business One",
          description:
            "All 850 units matched across PO, GRN, and Invoice with ₹0 discrepancy. Ready to post ₹2,98,500 sales voucher to SAP B1.",
          agentSlug: "po-parser-agent",
          actionType: "SYNC_ERP",
          financialImpact: 298500,
          riskLevel: "LOW",
          targetEntity: "ZP-PO-2026-4419",
          payloadJson: JSON.stringify({
            poNumber: "ZP-PO-2026-4419",
            erpTarget: "SAP Business One",
          }),
          status: "PENDING",
        },
        {
          title: "Dispatch WhatsApp Address Re-Confirmation for 18 High-Risk NDR Orders",
          description:
            "Courier NDR Agent isolated 18 COD shipments marked 'Customer Unreachable' in Unicommerce. Sending WhatsApp confirmation reduces RTO by ~62%.",
          agentSlug: "courier-rto-agent",
          actionType: "SEND_WHATSAPP",
          financialImpact: 24300,
          riskLevel: "MEDIUM",
          targetEntity: "NDR-BATCH-2026-12",
          payloadJson: JSON.stringify({
            batchId: "NDR-BATCH-2026-12",
            recipientCount: 18,
            channel: "WhatsApp Business",
          }),
          status: "PENDING",
        },
      ],
    });
  }

  // 6. Immutable Audit Log
  const existingLogs = await prisma.auditLog.count();
  if (existingLogs === 0) {
    await prisma.auditLog.createMany({
      data: [
        {
          actor: "COMMERCEOS Ads — OOS Ad-Guard Agent",
          actorType: "AGENT",
          action: "APPROVAL_QUEUED",
          entityType: "SKU_AD",
          entityId: "TA-PROT-CHOC-1KG",
          summary: "Detected 18% availability on Blinkit Bengaluru; queued ad-pause approval to protect ₹18,500/day.",
          metadataJson: JSON.stringify({ availabilityPct: 18, dailyAdSpend: 18500 }),
        },
        {
          actor: "3-Way Reconciliation & Claims Agent",
          actorType: "AGENT",
          action: "DISCREPANCY_FLAGGED",
          entityType: "PURCHASE_ORDER",
          entityId: "BL-PO-2026-9082",
          summary: "Flagged ₹59,500 short-supply discrepancy (170 units) between Invoice and Blinkit GRN.",
          metadataJson: JSON.stringify({ poAmount: 420000, grnAmount: 360500 }),
        },
        {
          actor: "Ops Lead (Human)",
          actorType: "HUMAN",
          action: "AD_PAUSED_APPROVED",
          entityType: "SKU_AD",
          entityId: "TA-PB-CRUNCH-340G",
          summary: "Approved pausing Swiggy Instamart ads for Unsweetened Peanut Butter 340g (12% stock).",
          metadataJson: JSON.stringify({ savedPerDay: 9800 }),
        },
        {
          actor: "PO-Parser & ERP Sync Agent",
          actorType: "AGENT",
          action: "PO_INGESTED",
          entityType: "PURCHASE_ORDER",
          entityId: "INS-PO-2026-1190",
          summary: "Parsed Swiggy Instamart PO #INS-PO-2026-1190 (600 units, ₹1,92,000) from email attachment.",
          metadataJson: JSON.stringify({ skuCount: 2, channel: "Swiggy Instamart" }),
        },
      ],
    });
  }

  // 7. Courier Shipments (NDR & RTO Prevention)
  const shipments = [
    {
      awbNumber: "DLV-992817401",
      orderNumber: "SHP-2026-8841",
      courier: "Delhivery",
      customerName: "Aarav Mehta",
      city: "Bengaluru",
      paymentMode: "COD",
      orderValue: 2199,
      status: "NDR_FLAGGED",
      ndrReason: "Customer Unreachable (No call log detected)",
      fakeAttemptScore: 88,
      whatsappVerified: false,
    },
    {
      awbNumber: "BLD-441092812",
      orderNumber: "SHP-2026-8845",
      courier: "BlueDart",
      customerName: "Priya Nair",
      city: "Mumbai",
      paymentMode: "COD",
      orderValue: 1499,
      status: "NDR_FLAGGED",
      ndrReason: "Address Incomplete — Gate security denied",
      fakeAttemptScore: 32,
      whatsappVerified: false,
    },
    {
      awbNumber: "XPB-773190221",
      orderNumber: "SHP-2026-8850",
      courier: "XpressBees",
      customerName: "Rohan Verma",
      city: "Delhi NCR",
      paymentMode: "COD",
      orderValue: 3299,
      status: "WHATSAPP_SENT",
      ndrReason: "Customer Requested Reschedule",
      fakeAttemptScore: 18,
      whatsappVerified: true,
    },
    {
      awbNumber: "SHF-661209334",
      orderNumber: "SHP-2026-8859",
      courier: "Shadowfax",
      customerName: "Sneha Kulkarni",
      city: "Pune",
      paymentMode: "PREPAID",
      orderValue: 1890,
      status: "NDR_FLAGGED",
      ndrReason: "Consignee Refused (GPS 4.2km away from pin)",
      fakeAttemptScore: 94,
      whatsappVerified: false,
    },
    {
      awbNumber: "DLV-992817999",
      orderNumber: "SHP-2026-8862",
      courier: "Delhivery",
      customerName: "Vikram Singh",
      city: "Hyderabad",
      paymentMode: "PREPAID",
      orderValue: 2650,
      status: "DELIVERED",
      ndrReason: null,
      fakeAttemptScore: 0,
      whatsappVerified: true,
    },
  ];

  for (const s of shipments) {
    await prisma.courierShipment.upsert({
      where: { awbNumber: s.awbNumber },
      update: s,
      create: s,
    });
  }

  // 8. Dark-Store Inventory Forecasts
  const forecasts = [
    {
      skuCode: "TA-PROT-CHOC-1KG",
      productName: "Whey Isolate Chocolate 1kg",
      channel: "Blinkit",
      hub: "BLR-Whitefield-Pod-04",
      onHandUnits: 42,
      dailyVelocity: 24.5,
      daysOfCover: 1.7,
      reorderPointDays: 7,
      suggestedOrderQty: 350,
      unitCost: 650,
      status: "CRITICAL_STOCKOUT",
    },
    {
      skuCode: "TA-MUESLI-BERRY-500G",
      productName: "Protein Muesli Berry 500g",
      channel: "Zepto",
      hub: "MUM-Bhiwandi-MotherHub-02",
      onHandUnits: 115,
      dailyVelocity: 32.0,
      daysOfCover: 3.6,
      reorderPointDays: 7,
      suggestedOrderQty: 450,
      unitCost: 220,
      status: "REORDER_SOON",
    },
    {
      skuCode: "TA-PB-CRUNCH-340G",
      productName: "Unsweetened Peanut Butter 340g",
      channel: "Swiggy Instamart",
      hub: "BLR-HSR-Pod-09",
      onHandUnits: 28,
      dailyVelocity: 19.0,
      daysOfCover: 1.5,
      reorderPointDays: 7,
      suggestedOrderQty: 300,
      unitCost: 165,
      status: "CRITICAL_STOCKOUT",
    },
    {
      skuCode: "TA-COLD-BREW-250ML",
      productName: "Nitro Cold Brew Pack of 6",
      channel: "Blinkit",
      hub: "DEL-Gurgaon-Pod-02",
      onHandUnits: 640,
      dailyVelocity: 38.0,
      daysOfCover: 16.8,
      reorderPointDays: 7,
      suggestedOrderQty: 0,
      unitCost: 410,
      status: "HEALTHY",
    },
    {
      skuCode: "TA-ELECTRO-LIME-30S",
      productName: "Hydration Electrolytes Lime 30s",
      channel: "Amazon",
      hub: "DEL-Manesar-FC-01",
      onHandUnits: 1420,
      dailyVelocity: 85.0,
      daysOfCover: 16.7,
      reorderPointDays: 10,
      suggestedOrderQty: 0,
      unitCost: 325,
      status: "HEALTHY",
    },
  ];

  for (const f of forecasts) {
    await prisma.inventoryForecast.upsert({
      where: { skuCode_channel_hub: { skuCode: f.skuCode, channel: f.channel, hub: f.hub } },
      update: f,
      create: f,
    });
  }

  // 9. Configurable HITL Guardrail Policies
  const policies = [
    {
      slug: "oos-ad-pause-threshold",
      name: "OOS Ad-Pause Stock Threshold",
      category: "ADS_GUARD",
      description: "Queue ad-pause approval whenever dark-store pincode availability drops below this percentage.",
      threshold: 35,
      unit: "%",
      enabled: true,
      requireHitl: true,
    },
    {
      slug: "po-discrepancy-claim-min",
      name: "Minimum Short-Supply Claim Value",
      category: "ORDER_TO_CASH",
      description: "Automatically draft a marketplace short-supply dispute when PO vs GRN gap exceeds this amount.",
      threshold: 2500,
      unit: "INR",
      enabled: true,
      requireHitl: true,
    },
    {
      slug: "erp-auto-sync-ceiling",
      name: "ERP Auto-Sync Approval Ceiling",
      category: "GOVERNANCE",
      description: "Require explicit Finance Lead sign-off before posting any ERP voucher above this value.",
      threshold: 100000,
      unit: "INR",
      enabled: true,
      requireHitl: true,
    },
    {
      slug: "ndr-fake-attempt-score",
      name: "Fake Courier Attempt Escalation Score",
      category: "LOGISTICS",
      description: "Auto-flag courier NDR for SLA penalty & WhatsApp buyer verification when GPS/call anomaly score exceeds this value.",
      threshold: 75,
      unit: "SCORE",
      enabled: true,
      requireHitl: true,
    },
    {
      slug: "replenishment-cover-days",
      name: "Dark-Store Replenishment Trigger",
      category: "ORDER_TO_CASH",
      description: "Draft a replenishment PO when dark-store Days-of-Cover falls below this threshold.",
      threshold: 5,
      unit: "DAYS",
      enabled: true,
      requireHitl: true,
    },
  ];

  for (const p of policies) {
    await prisma.rulePolicy.upsert({
      where: { slug: p.slug },
      update: p,
      create: p,
    });
  }

  // 10. Sample Agent Run Trace & Webhook Events
  const existingRuns = await prisma.agentRun.count();
  if (existingRuns === 0) {
    await prisma.agentRun.create({
      data: {
        agentSlug: "oos-ad-guard-agent",
        trigger: "SCHEDULED",
        status: "AWAITING_APPROVAL",
        modelUsed: "deterministic-tool-engine",
        durationMs: 412,
        tokensUsed: 840,
        summary: "Scanned 6 SKU-channel pairs; isolated 2 low-stock active campaigns burning ₹30,900/day.",
        traceJson: JSON.stringify([
          { step: 1, type: "TOOL_CALL", toolName: "load_guardrail_policy", input: { slug: "oos-ad-pause-threshold" }, output: { threshold: 35, requireHitl: true }, latencyMs: 18 },
          { step: 2, type: "TOOL_CALL", toolName: "query_sku_channel_metrics", input: { maxAvailabilityPct: 35, adStatus: "ACTIVE" }, output: { matchedSkus: ["TA-PROT-CHOC-1KG", "TA-MUESLI-BERRY-500G"], dailyWaste: 30900 }, latencyMs: 64 },
          { step: 3, type: "REASONING", toolName: "evaluate_roas_impact", input: { threshold: 35 }, output: { decision: "PAUSE_AD_REQUIRED", confidence: 0.96 }, latencyMs: 210 },
          { step: 4, type: "TOOL_CALL", toolName: "queue_hitl_approval", input: { targetEntity: "TA-PROT-CHOC-1KG", actionType: "PAUSE_AD" }, output: { status: "PENDING", channel: "WhatsApp + Dashboard" }, latencyMs: 120 },
        ]),
      },
    });
  }

  const existingWebhooks = await prisma.webhookEvent.count();
  if (existingWebhooks === 0) {
    await prisma.webhookEvent.createMany({
      data: [
        {
          source: "Blinkit",
          eventType: "po.grn_mismatch",
          status: "PROCESSED",
          payloadJson: JSON.stringify({ poNumber: "BL-PO-2026-9082", ordered: 1200, grn: 1030, gapInr: 59500 }),
          responseMsg: "Triggered 3-Way Reconciliation Agent & queued HITL claim approval.",
          latencyMs: 142,
        },
        {
          source: "Unicommerce",
          eventType: "shipment.ndr_flagged",
          status: "PROCESSED",
          payloadJson: JSON.stringify({ awb: "DLV-992817401", courier: "Delhivery", reason: "Customer Unreachable" }),
          responseMsg: "Scored fake-attempt probability 88/100; queued WhatsApp verification.",
          latencyMs: 96,
        },
      ],
    });
  }

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
