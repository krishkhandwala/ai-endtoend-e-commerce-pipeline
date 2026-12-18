import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    await prisma.$transaction([
      prisma.purchaseOrder.deleteMany({}),
      prisma.skuChannelMetric.deleteMany({}),
      prisma.approvalRequest.deleteMany({}),
      prisma.courierShipment.deleteMany({}),
      prisma.inventoryForecast.deleteMany({}),
      prisma.auditLog.create({
        data: {
          actor: "Ops Lead (Human)",
          actorType: "HUMAN",
          action: "WORKSPACE_CLEARED",
          entityType: "SYSTEM",
          entityId: "WORKSPACE",
          summary: "Cleared all sample operational data to start fresh with live uploaded files.",
        },
      }),
    ]);

    return NextResponse.json({ ok: true, message: "Workspace cleared. Ready for your own CSV files!" });
  } catch (error) {
    console.error("POST /api/workspace/reset error:", error);
    return NextResponse.json({ error: "Failed to clear workspace" }, { status: 500 });
  }
}
