import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();
    const query = String(message || "").trim();
    if (!query) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const [pos, skus, approvals, agents] = await Promise.all([
      prisma.purchaseOrder.findMany(),
      prisma.skuChannelMetric.findMany(),
      prisma.approvalRequest.findMany({ where: { status: "PENDING" } }),
      prisma.agentDefinition.findMany(),
    ]);

    const totalDiscrepancy = pos.reduce((s, p) => s + p.discrepancyAmount, 0);
    const oosBurning = skus.filter((s) => s.availabilityPct < 35 && s.adStatus === "ACTIVE");
    const oosDailyWaste = oosBurning.reduce((s, k) => s + k.dailyAdSpend, 0);
    const totalSavings = agents.reduce((s, a) => s + a.savingsGenerated, 0);

    // Optional live OpenAI call if OPENAI_API_KEY is configured
    const openAiKey = process.env.OPENAI_API_KEY;
    if (openAiKey && openAiKey.startsWith("sk-")) {
      try {
        const systemContext = `You are ThreeArrow AI Operations Copilot for an e-commerce & Q-commerce brand.
Live operational telemetry:
- Total POs: ${pos.length}, Total Discrepancy: ₹${totalDiscrepancy.toLocaleString("en-IN")}
- Pending Human-in-the-Loop Approvals: ${approvals.length}
- OOS/Low-Stock Active Ad Campaigns burning spend: ${oosBurning.length} (₹${oosDailyWaste.toLocaleString("en-IN")}/day)
- Total AI Agent Savings Generated: ₹${totalSavings.toLocaleString("en-IN")}
Answer concisely with concrete numbers and recommended next actions.`;

        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openAiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              { role: "system", content: systemContext },
              { role: "user", content: query },
            ],
            temperature: 0.3,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const reply = data.choices?.[0]?.message?.content;
          if (reply) {
            return NextResponse.json({ reply, mode: "LLM_LIVE" });
          }
        }
      } catch (llmErr) {
        console.warn("OpenAI fallback triggered:", llmErr);
      }
    }

    // Deterministic live-DB intelligence engine (works 100% out-of-the-box)
    const lower = query.toLowerCase();
    let reply = "";

    if (lower.includes("oos") || lower.includes("ad") || lower.includes("spend") || lower.includes("blinkit") || lower.includes("zepto")) {
      if (oosBurning.length === 0) {
        reply = `All Q-Commerce ad campaigns are currently protected! Zero out-of-stock SKUs are burning ad spend across Blinkit, Zepto, Instamart, and Amazon.`;
      } else {
        const list = oosBurning
          .map(
            (s) =>
              `• **${s.skuCode}** (${s.productName}) on **${s.channel} (${s.region})**: ${s.availabilityPct}% availability, burning **₹${s.dailyAdSpend.toLocaleString("en-IN")}/day** at ${s.roas}x ROAS.`
          )
          .join("\n");
        reply = `**ThreeArrow Ads Guard Alert:**\nFound **${oosBurning.length}** low-stock/OOS SKU campaigns burning **₹${oosDailyWaste.toLocaleString("en-IN")}/day**:\n\n${list}\n\nRecommendation: Head to the **Approvals Queue** to approve the queued ad-pause actions immediately.`;
      }
    } else if (lower.includes("po") || lower.includes("discrepancy") || lower.includes("claim") || lower.includes("reconcil")) {
      const discPos = pos.filter((p) => p.discrepancyAmount > 0);
      const list = discPos
        .map(
          (p) =>
            `• **${p.poNumber}** (${p.channel}): Ordered ${p.totalUnitsOrdered} units vs GRN ${p.totalUnitsGrn} units → **₹${p.discrepancyAmount.toLocaleString("en-IN")}** gap (${p.status}).`
        )
        .join("\n");
      reply = `**Order-to-Cash Reconciliation Summary:**\nTracking **${pos.length}** Purchase Orders with **₹${totalDiscrepancy.toLocaleString("en-IN")}** in total short-supply/payout discrepancies:\n\n${list || "No active discrepancies found."}\n\nRecommendation: Approve pending dispute claims in the **Approvals Queue** to recover funds.`;
    } else if (lower.includes("approval") || lower.includes("pending") || lower.includes("hitl")) {
      const list = approvals
        .map(
          (a) =>
            `• **[${a.riskLevel}]** ${a.title} (Impact: ₹${a.financialImpact.toLocaleString("en-IN")})`
        )
        .join("\n");
      reply = `**Human-in-the-Loop Governance Queue:**\nThere are **${approvals.length}** actions paused for your explicit confirmation:\n\n${list || "All approvals are cleared!"}`;
    } else {
      reply = `**ThreeArrow Live Morning Brief:**\n• **Order-to-Cash:** ${pos.length} POs tracked | **₹${totalDiscrepancy.toLocaleString("en-IN")}** claimable discrepancies\n• **ThreeArrow Ads Guard:** ${oosBurning.length} OOS/low-stock campaigns burning **₹${oosDailyWaste.toLocaleString("en-IN")}/day**\n• **HITL Approvals Pending:** ${approvals.length} actions awaiting human confirmation\n• **Cumulative AI Savings:** **₹${totalSavings.toLocaleString("en-IN")}** across ${agents.length} autonomous agents\n\nAsk me about *"OOS ad spend"*, *"PO discrepancies"*, or *"pending approvals"* for a deep dive.`;
    }

    return NextResponse.json({ reply, mode: "DETERMINISTIC_DB" });
  } catch (error) {
    console.error("POST /api/copilot error:", error);
    return NextResponse.json({ error: "Copilot failed to respond" }, { status: 500 });
  }
}
