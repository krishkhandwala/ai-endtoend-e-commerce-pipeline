import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { executeAgentRuntime } from "@/lib/agent-runtime";

export async function GET() {
  try {
    const events = await prisma.webhookEvent.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
    });
    return NextResponse.json({ events });
  } catch (error) {
    console.error("GET /api/webhooks error:", error);
    return NextResponse.json({ error: "Failed to fetch webhooks" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const started = Date.now();
  try {
    const { source, eventType, payload } = await req.json();
    let responseMsg = "Event ingested.";

    if (eventType === "stock.dropped") {
      const res = await executeAgentRuntime("oos-ad-guard-agent", "WEBHOOK");
      responseMsg = `Executed OOS Ad-Guard Agent: ${res.summary}`;
    } else if (eventType === "po.grn_mismatch") {
      const res = await executeAgentRuntime("reconciliation-claims-agent", "WEBHOOK");
      responseMsg = `Executed 3-Way Reconciliation Agent: ${res.summary}`;
    } else if (eventType === "shipment.ndr_flagged") {
      const res = await executeAgentRuntime("courier-rto-agent", "WEBHOOK");
      responseMsg = `Executed Courier NDR Agent: ${res.summary}`;
    } else {
      responseMsg = `Processed ${source} ${eventType} webhook successfully.`;
    }

    const event = await prisma.webhookEvent.create({
      data: {
        source: source || "Custom",
        eventType: eventType || "custom.event",
        status: "PROCESSED",
        payloadJson: JSON.stringify(payload || { timestamp: new Date().toISOString() }),
        responseMsg,
        latencyMs: Math.max(24, Date.now() - started),
      },
    });

    return NextResponse.json({ event });
  } catch (error) {
    console.error("POST /api/webhooks error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
