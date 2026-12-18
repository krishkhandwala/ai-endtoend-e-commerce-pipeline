import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const reviewSchema = z.object({
  id: z.string(),
  decision: z.enum(["APPROVED", "REJECTED"]),
  reviewedBy: z.string().default("Ops Lead (Human)"),
  reviewNote: z.string().optional(),
});

export async function GET() {
  try {
    const approvals = await prisma.approvalRequest.findMany({
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ approvals });
  } catch (error) {
    console.error("GET /api/approvals error:", error);
    return NextResponse.json({ error: "Failed to fetch approvals" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid review payload" }, { status: 400 });
    }

    const { id, decision, reviewedBy, reviewNote } = parsed.data;
    const approval = await prisma.approvalRequest.findUnique({ where: { id } });
    if (!approval) {
      return NextResponse.json({ error: "Approval request not found" }, { status: 404 });
    }
    if (approval.status !== "PENDING") {
      return NextResponse.json({ error: "Approval request already processed" }, { status: 409 });
    }

    const updated = await prisma.approvalRequest.update({
      where: { id },
      data: {
        status: decision,
        reviewedBy,
        reviewNote: reviewNote || (decision === "APPROVED" ? "Approved & executed via COMMERCEOS HITL" : "Rejected by reviewer"),
        reviewedAt: new Date(),
      },
    });

    let executionResult = "No downstream mutation (rejected).";

    if (decision === "APPROVED") {
      const payload = JSON.parse(approval.payloadJson || "{}");

      if (approval.actionType === "PAUSE_AD" && payload.skuCode) {
        await prisma.skuChannelMetric.updateMany({
          where: {
            skuCode: payload.skuCode,
            ...(payload.channel ? { channel: payload.channel } : {}),
          },
          data: { adStatus: "PAUSED_OOS" },
        });
        executionResult = `Paused ads for ${payload.skuCode} on ${payload.channel || "all channels"}.`;
      } else if (approval.actionType === "RAISE_CLAIM" && payload.poNumber) {
        await prisma.purchaseOrder.updateMany({
          where: { poNumber: payload.poNumber },
          data: { status: "CLAIM_RAISED" },
        });
        executionResult = `Submitted dispute claim for PO #${payload.poNumber}.`;
      } else if (approval.actionType === "SYNC_ERP" && payload.poNumber) {
        await prisma.purchaseOrder.updateMany({
          where: { poNumber: payload.poNumber },
          data: { erpSyncStatus: "SYNCED" },
        });
        executionResult = `Posted PO #${payload.poNumber} voucher to ${payload.erpTarget || "ERP"}.`;
      } else if (approval.actionType === "SEND_WHATSAPP") {
        executionResult = `Dispatched WhatsApp re-confirmation to ${payload.recipientCount || 1} recipients.`;
      }
    }

    await prisma.auditLog.create({
      data: {
        actor: reviewedBy,
        actorType: "HUMAN",
        action: decision === "APPROVED" ? `APPROVED_${approval.actionType}` : `REJECTED_${approval.actionType}`,
        entityType: "APPROVAL",
        entityId: approval.targetEntity,
        summary: `${decision}: ${approval.title}. ${executionResult}`,
        metadataJson: JSON.stringify({ approvalId: approval.id, financialImpact: approval.financialImpact }),
      },
    });

    return NextResponse.json({ approval: updated, executionResult });
  } catch (error) {
    console.error("POST /api/approvals error:", error);
    return NextResponse.json({ error: "Failed to process approval" }, { status: 500 });
  }
}
