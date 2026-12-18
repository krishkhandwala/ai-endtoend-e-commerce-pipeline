import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const integrationActionSchema = z.object({
  slug: z.string(),
  action: z.enum(["SYNC", "TOGGLE"]),
});

export async function GET() {
  try {
    const integrations = await prisma.integration.findMany({
      orderBy: [{ status: "asc" }, { category: "asc" }, { name: "asc" }],
    });
    return NextResponse.json({ integrations });
  } catch (error) {
    console.error("GET /api/integrations error:", error);
    return NextResponse.json({ error: "Failed to fetch integrations" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = integrationActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid integration action" }, { status: 400 });
    }

    const { slug, action } = parsed.data;
    const integration = await prisma.integration.findUnique({ where: { slug } });
    if (!integration) {
      return NextResponse.json({ error: "Integration not found" }, { status: 404 });
    }

    if (action === "TOGGLE") {
      const nextStatus = integration.status === "CONNECTED" ? "DISCONNECTED" : "CONNECTED";
      const updated = await prisma.integration.update({
        where: { slug },
        data: {
          status: nextStatus,
          lastSyncAt: nextStatus === "CONNECTED" ? new Date() : integration.lastSyncAt,
        },
      });

      await prisma.auditLog.create({
        data: {
          actor: "Ops Lead (Human)",
          actorType: "HUMAN",
          action: nextStatus === "CONNECTED" ? "INTEGRATION_CONNECTED" : "INTEGRATION_DISCONNECTED",
          entityType: "INTEGRATION",
          entityId: slug,
          summary: `${nextStatus === "CONNECTED" ? "Connected" : "Disconnected"} ${integration.name} (${integration.category}).`,
        },
      });

      return NextResponse.json({ integration: updated });
    }

    // Trigger live sync
    const syncedDelta = Math.floor(15 + Math.random() * 85);
    const updated = await prisma.integration.update({
      where: { slug },
      data: {
        status: "CONNECTED",
        recordsSynced: { increment: syncedDelta },
        lastSyncAt: new Date(),
      },
    });

    await prisma.auditLog.create({
      data: {
        actor: "COMMERCEOS Sync Engine",
        actorType: "SYSTEM",
        action: "INTEGRATION_SYNCED",
        entityType: "INTEGRATION",
        entityId: slug,
        summary: `Synced ${syncedDelta} fresh records from ${integration.name}.`,
      },
    });

    return NextResponse.json({ integration: updated, syncedDelta });
  } catch (error) {
    console.error("POST /api/integrations error:", error);
    return NextResponse.json({ error: "Failed to update integration" }, { status: 500 });
  }
}
