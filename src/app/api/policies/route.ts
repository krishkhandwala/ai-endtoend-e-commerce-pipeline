import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const updatePolicySchema = z.object({
  slug: z.string(),
  threshold: z.number().min(0),
  enabled: z.boolean(),
  requireHitl: z.boolean(),
});

export async function GET() {
  try {
    const policies = await prisma.rulePolicy.findMany({ orderBy: { category: "asc" } });
    return NextResponse.json({ policies });
  } catch (error) {
    console.error("GET /api/policies error:", error);
    return NextResponse.json({ error: "Failed to fetch policies" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = updatePolicySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid policy payload" }, { status: 400 });
    }

    const { slug, threshold, enabled, requireHitl } = parsed.data;
    const updated = await prisma.rulePolicy.update({
      where: { slug },
      data: { threshold, enabled, requireHitl },
    });

    await prisma.auditLog.create({
      data: {
        actor: "Ops Lead (Human)",
        actorType: "HUMAN",
        action: "GUARDRAIL_POLICY_UPDATED",
        entityType: "POLICY",
        entityId: slug,
        summary: `Updated ${updated.name} → threshold: ${threshold} ${updated.unit}, enabled: ${enabled}, HITL: ${requireHitl}.`,
      },
    });

    return NextResponse.json({ policy: updated });
  } catch (error) {
    console.error("POST /api/policies error:", error);
    return NextResponse.json({ error: "Failed to update policy" }, { status: 500 });
  }
}
