import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { executeAgentRuntime } from "@/lib/agent-runtime";

const agentActionSchema = z.object({
  slug: z.string(),
  action: z.enum(["RUN", "TOGGLE_STATUS"]),
});

export async function GET() {
  try {
    const agents = await prisma.agentDefinition.findMany({
      orderBy: { runsCount: "desc" },
      include: {
        runs: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
    });
    return NextResponse.json({ agents });
  } catch (error) {
    console.error("GET /api/agents error:", error);
    return NextResponse.json({ error: "Failed to fetch agents" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = agentActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid agent action" }, { status: 400 });
    }

    const { slug, action } = parsed.data;
    const agent = await prisma.agentDefinition.findUnique({ where: { slug } });
    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    if (action === "TOGGLE_STATUS") {
      const nextStatus = agent.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
      const updated = await prisma.agentDefinition.update({
        where: { slug },
        data: { status: nextStatus },
      });

      await prisma.auditLog.create({
        data: {
          actor: "Ops Lead (Human)",
          actorType: "HUMAN",
          action: nextStatus === "ACTIVE" ? "AGENT_RESUMED" : "AGENT_PAUSED",
          entityType: "AGENT",
          entityId: slug,
          summary: `${nextStatus === "ACTIVE" ? "Resumed" : "Paused"} ${agent.name}.`,
        },
      });

      return NextResponse.json({ agent: updated });
    }

    const result = await executeAgentRuntime(slug, "MANUAL");
    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/agents error:", error);
    return NextResponse.json({ error: "Failed to execute agent action" }, { status: 500 });
  }
}
