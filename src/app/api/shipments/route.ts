import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const shipments = await prisma.courierShipment.findMany({
      orderBy: [{ fakeAttemptScore: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ shipments });
  } catch (error) {
    console.error("GET /api/shipments error:", error);
    return NextResponse.json({ error: "Failed to load shipments" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { awbNumber, action } = await req.json();
    const shipment = await prisma.courierShipment.findUnique({ where: { awbNumber } });
    if (!shipment) {
      return NextResponse.json({ error: "Shipment not found" }, { status: 404 });
    }

    if (action === "SEND_WHATSAPP") {
      const updated = await prisma.courierShipment.update({
        where: { awbNumber },
        data: { status: "WHATSAPP_SENT", whatsappVerified: true },
      });
      await prisma.auditLog.create({
        data: {
          actor: "Courier NDR & RTO Prevention Agent",
          actorType: "AGENT",
          action: "NDR_WHATSAPP_DISPATCHED",
          entityType: "SHIPMENT",
          entityId: awbNumber,
          summary: `Sent WhatsApp address & slot re-confirmation to ${shipment.customerName} (${shipment.city}) for ${awbNumber}.`,
        },
      });
      return NextResponse.json({ shipment: updated });
    }

    const updated = await prisma.courierShipment.update({
      where: { awbNumber },
      data: { status: "REATTEMPT_SCHEDULED" },
    });
    await prisma.auditLog.create({
      data: {
        actor: "Ops Lead (Human)",
        actorType: "HUMAN",
        action: "COURIER_REATTEMPT_SCHEDULED",
        entityType: "SHIPMENT",
        entityId: awbNumber,
        summary: `Escalated ${shipment.courier} fake-attempt NDR (${shipment.fakeAttemptScore}/100) and forced priority re-attempt for ${awbNumber}.`,
      },
    });
    return NextResponse.json({ shipment: updated });
  } catch (error) {
    console.error("POST /api/shipments error:", error);
    return NextResponse.json({ error: "Failed to update shipment" }, { status: 500 });
  }
}
