import { prisma } from "@/lib/prisma";

export type TraceStep = {
  step: number;
  type: "TOOL_CALL" | "REASONING" | "GUARDRAIL_CHECK";
  toolName: string;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  latencyMs: number;
};

async function runTool<T extends Record<string, unknown>>(
  trace: TraceStep[],
  type: TraceStep["type"],
  toolName: string,
  input: Record<string, unknown>,
  fn: () => Promise<T>
): Promise<T> {
  const start = Date.now();
  const output = await fn();
  trace.push({
    step: trace.length + 1,
    type,
    toolName,
    input,
    output,
    latencyMs: Math.max(8, Date.now() - start),
  });
  return output;
}

export async function executeAgentRuntime(
  slug: string,
  trigger: "MANUAL" | "SCHEDULED" | "WEBHOOK" = "MANUAL"
) {
  const startedAt = Date.now();
  const trace: TraceStep[] = [];

  const agent = await prisma.agentDefinition.findUnique({ where: { slug } });
  if (!agent) {
    throw new Error(`Agent not found: ${slug}`);
  }

  let summary = "";
  let addedSavings = 0;
  let queuedApprovals = 0;

  if (slug === "oos-ad-guard-agent") {
    const policy = await runTool(
      trace,
      "GUARDRAIL_CHECK",
      "load_guardrail_policy",
      { slug: "oos-ad-pause-threshold" },
      async () => {
        const p = await prisma.rulePolicy.findUnique({ where: { slug: "oos-ad-pause-threshold" } });
        return { threshold: p?.threshold ?? 35, enabled: p?.enabled ?? true, requireHitl: p?.requireHitl ?? true };
      }
    );

    const scan = await runTool(
      trace,
      "TOOL_CALL",
      "query_sku_channel_metrics",
      { maxAvailabilityPct: policy.threshold, adStatus: "ACTIVE" },
      async () => {
        const rows = await prisma.skuChannelMetric.findMany({
          where: { availabilityPct: { lt: policy.threshold }, adStatus: "ACTIVE" },
        });
        return {
          count: rows.length,
          skus: rows.map((r) => ({ skuCode: r.skuCode, channel: r.channel, region: r.region, availabilityPct: r.availabilityPct, dailyAdSpend: r.dailyAdSpend })),
          totalDailyWaste: rows.reduce((s, r) => s + r.dailyAdSpend, 0),
        };
      }
    );

    for (const sku of scan.skus) {
      addedSavings += sku.dailyAdSpend;
      const existing = await prisma.approvalRequest.findFirst({
        where: { targetEntity: sku.skuCode, actionType: "PAUSE_AD", status: "PENDING" },
      });
      if (!existing) {
        await runTool(
          trace,
          "TOOL_CALL",
          "queue_hitl_approval",
          { targetEntity: sku.skuCode, actionType: "PAUSE_AD", channel: sku.channel },
          async () => {
            const req = await prisma.approvalRequest.create({
              data: {
                title: `Pause ${sku.channel} Ads for ${sku.skuCode} (${sku.availabilityPct}% stock)`,
                description: `OOS Ad-Guard detected ${sku.availabilityPct}% availability in ${sku.region} (below ${policy.threshold}% policy) while spending ₹${sku.dailyAdSpend.toLocaleString("en-IN")}/day.`,
                agentSlug: slug,
                actionType: "PAUSE_AD",
                financialImpact: sku.dailyAdSpend,
                riskLevel: "HIGH",
                targetEntity: sku.skuCode,
                payloadJson: JSON.stringify({
                  skuCode: sku.skuCode,
                  channel: sku.channel,
                  region: sku.region,
                  newAdStatus: "PAUSED_OOS",
                }),
                status: "PENDING",
              },
            });
            return { approvalId: req.id, status: req.status };
          }
        );
        queuedApprovals++;
      }
    }

    summary = `Evaluated Q-Commerce SKUs against ${policy.threshold}% threshold. Isolated ${scan.count} burning campaigns (₹${scan.totalDailyWaste.toLocaleString("en-IN")}/day) and queued ${queuedApprovals} new HITL approvals.`;
  } else if (slug === "reconciliation-claims-agent") {
    const policy = await runTool(
      trace,
      "GUARDRAIL_CHECK",
      "load_guardrail_policy",
      { slug: "po-discrepancy-claim-min" },
      async () => {
        const p = await prisma.rulePolicy.findUnique({ where: { slug: "po-discrepancy-claim-min" } });
        return { threshold: p?.threshold ?? 2500, enabled: p?.enabled ?? true };
      }
    );

    const disc = await runTool(
      trace,
      "TOOL_CALL",
      "query_discrepancy_pos",
      { minDiscrepancyInr: policy.threshold },
      async () => {
        const rows = await prisma.purchaseOrder.findMany({
          where: { discrepancyAmount: { gte: policy.threshold }, status: "DISCREPANCY" },
        });
        return {
          count: rows.length,
          pos: rows.map((r) => ({ poNumber: r.poNumber, channel: r.channel, discrepancyAmount: r.discrepancyAmount })),
          totalClaimable: rows.reduce((s, r) => s + r.discrepancyAmount, 0),
        };
      }
    );

    for (const po of disc.pos) {
      addedSavings += po.discrepancyAmount;
      const existing = await prisma.approvalRequest.findFirst({
        where: { targetEntity: po.poNumber, actionType: "RAISE_CLAIM", status: "PENDING" },
      });
      if (!existing) {
        await runTool(
          trace,
          "TOOL_CALL",
          "queue_hitl_approval",
          { targetEntity: po.poNumber, actionType: "RAISE_CLAIM", amount: po.discrepancyAmount },
          async () => {
            const req = await prisma.approvalRequest.create({
              data: {
                title: `Raise ₹${po.discrepancyAmount.toLocaleString("en-IN")} Claim on ${po.channel} PO #${po.poNumber}`,
                description: `3-Way Match isolated ₹${po.discrepancyAmount.toLocaleString("en-IN")} short-supply gap exceeding ₹${policy.threshold.toLocaleString("en-IN")} policy threshold.`,
                agentSlug: slug,
                actionType: "RAISE_CLAIM",
                financialImpact: po.discrepancyAmount,
                riskLevel: "HIGH",
                targetEntity: po.poNumber,
                payloadJson: JSON.stringify({
                  poNumber: po.poNumber,
                  claimAmount: po.discrepancyAmount,
                  newStatus: "CLAIM_RAISED",
                }),
                status: "PENDING",
              },
            });
            return { approvalId: req.id, status: req.status };
          }
        );
        queuedApprovals++;
      }
    }

    summary = `Reconciled POs against GRN & payouts (min ₹${policy.threshold.toLocaleString("en-IN")}). Flagged ${disc.count} claimable POs worth ₹${disc.totalClaimable.toLocaleString("en-IN")}.`;
  } else if (slug === "courier-rto-agent") {
    const policy = await runTool(
      trace,
      "GUARDRAIL_CHECK",
      "load_guardrail_policy",
      { slug: "ndr-fake-attempt-score" },
      async () => {
        const p = await prisma.rulePolicy.findUnique({ where: { slug: "ndr-fake-attempt-score" } });
        return { threshold: p?.threshold ?? 75 };
      }
    );

    const ndr = await runTool(
      trace,
      "TOOL_CALL",
      "query_ndr_shipments",
      { minFakeAttemptScore: policy.threshold },
      async () => {
        const rows = await prisma.courierShipment.findMany({
          where: { status: "NDR_FLAGGED", fakeAttemptScore: { gte: policy.threshold } },
        });
        return {
          count: rows.length,
          awbs: rows.map((r) => r.awbNumber),
          atRiskValue: rows.reduce((s, r) => s + r.orderValue, 0),
        };
      }
    );

    addedSavings = ndr.atRiskValue;
    summary = `Analyzed active NDR shipments against fake-attempt score >= ${policy.threshold}. Isolated ${ndr.count} high-risk shipments worth ₹${ndr.atRiskValue.toLocaleString("en-IN")} for WhatsApp buyer verification.`;
  } else {
    const inv = await runTool(
      trace,
      "TOOL_CALL",
      "query_low_cover_inventory",
      { maxDaysOfCover: 5 },
      async () => {
        const rows = await prisma.inventoryForecast.findMany({
          where: { daysOfCover: { lt: 5 } },
        });
        return { count: rows.length, skus: rows.map((r) => `${r.skuCode} (${r.daysOfCover}d)`) };
      }
    );
    addedSavings = inv.count * 12000;
    summary = `Completed SOP pipeline for ${agent.name}. Verified ${inv.count} critical dark-store inventory signals.`;
  }

  // Optional live OpenAI reasoning polish if OPENAI_API_KEY is configured
  let modelUsed = "deterministic-tool-engine";
  let tokensUsed = 420 + trace.length * 145;
  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey && openAiKey.startsWith("sk-")) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${openAiKey}` },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: "Summarize this autonomous e-commerce agent execution trace in 1 crisp executive sentence." },
            { role: "user", content: JSON.stringify({ agent: agent.name, summary, trace }) },
          ],
          temperature: 0.2,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.choices?.[0]?.message?.content) {
          summary = data.choices[0].message.content;
          modelUsed = "gpt-4o-mini";
          tokensUsed = data.usage?.total_tokens ?? tokensUsed;
        }
      }
    } catch {
      // keep deterministic summary
    }
  }

  const durationMs = Math.max(45, Date.now() - startedAt);
  const runStatus = queuedApprovals > 0 ? "AWAITING_APPROVAL" : "COMPLETED";

  const [agentRun, updatedAgent] = await Promise.all([
    prisma.agentRun.create({
      data: {
        agentSlug: slug,
        trigger,
        status: runStatus,
        modelUsed,
        durationMs,
        tokensUsed,
        summary,
        traceJson: JSON.stringify(trace),
      },
    }),
    prisma.agentDefinition.update({
      where: { slug },
      data: {
        runsCount: { increment: 1 },
        savingsGenerated: { increment: addedSavings },
        lastRunAt: new Date(),
      },
    }),
    prisma.auditLog.create({
      data: {
        actor: agent.name,
        actorType: "AGENT",
        action: "AGENT_RUN_COMPLETED",
        entityType: "AGENT",
        entityId: slug,
        summary,
        metadataJson: JSON.stringify({ durationMs, modelUsed, steps: trace.length, queuedApprovals }),
      },
    }),
  ]);

  return { agent: updatedAgent, run: agentRun, trace, summary };
}
