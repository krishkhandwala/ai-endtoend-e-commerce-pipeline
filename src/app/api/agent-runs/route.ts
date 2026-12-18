import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { executeAgentRuntime } from "@/lib/agent-runtime";

export async function GET(req: NextRequest) {
  try {
    const agentSlug = req.nextUrl.searchParams.get("agentSlug");
    const runs = await prisma.agentRun.findMany({
      where: agentSlug ? { agentSlug } : undefined,
      orderBy: { createdAt: "desc" },
      take: 30,
    });
    return NextResponse.json({ runs });
  } catch (error) {
    console.error("GET /api/agent-runs error:", error);
    return NextResponse.json({ error: "Failed to fetch agent runs" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { slug, trigger } = await req.json();
    if (!slug) {
      return NextResponse.json({ error: "Agent slug is required" }, { status: 400 });
    }
    const result = await executeAgentRuntime(slug, trigger || "MANUAL");
    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/agent-runs error:", error);
    return NextResponse.json({ error: "Failed to execute agent runtime" }, { status: 500 });
  }
}
