"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { formatINR, formatRelativeTime } from "@/lib/format";
import { Bot, Play, Pause, CheckCircle2, ShieldCheck, Loader2 } from "lucide-react";

type Agent = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  status: string;
  schedule: string;
  sopStepsJson: string;
  requiresApproval: boolean;
  runsCount: number;
  savingsGenerated: number;
  lastRunAt: string | null;
};

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [runOutput, setRunOutput] = useState<string | null>(null);

  async function loadAgents() {
    const res = await fetch("/api/agents");
    const json = await res.json();
    setAgents(json.agents || []);
  }

  useEffect(() => {
    loadAgents();
  }, []);

  async function triggerAction(slug: string, action: "RUN" | "TOGGLE_STATUS") {
    setBusySlug(slug);
    setRunOutput(null);
    try {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, action }),
      });
      const json = await res.json();
      if (json.summary) {
        setRunOutput(json.summary);
      }
      await loadAgents();
    } finally {
      setBusySlug(null);
    }
  }

  return (
    <AppShell
      title="AI Agents & SOP Studio"
      subtitle="Autonomous digital labor codified into auditable step-by-step SOPs"
    >
      <div className="space-y-6">
        {runOutput && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
            <strong>Agent Execution Complete:</strong> {runOutput}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {agents.map((agent) => {
            const steps: string[] = JSON.parse(agent.sopStepsJson || "[]");
            return (
              <div
                key={agent.id}
                className="rounded-2xl border border-slate-800 bg-[#0b1120] p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                        <Bot className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white text-sm">{agent.name}</h3>
                        <div className="text-[11px] text-slate-400">
                          {agent.schedule} · Last run {formatRelativeTime(agent.lastRunAt)}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${
                        agent.status === "ACTIVE"
                          ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                          : "bg-slate-800 text-slate-400 border-slate-700"
                      }`}
                    >
                      {agent.status}
                    </span>
                  </div>

                  <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                    {agent.description}
                  </p>

                  {/* SOP Steps */}
                  <div className="mt-4 rounded-xl bg-slate-900/70 border border-slate-800/80 p-3.5 space-y-2">
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                      Codified SOP Pipeline
                    </div>
                    {steps.map((step, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4 text-xs">
                    <div>
                      <span className="text-slate-500">Runs:</span>{" "}
                      <strong className="text-slate-200">{agent.runsCount}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Savings:</span>{" "}
                      <strong className="text-emerald-400">
                        {formatINR(agent.savingsGenerated)}
                      </strong>
                    </div>
                    {agent.requiresApproval && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-amber-400">
                        <ShieldCheck className="h-3.5 w-3.5" /> HITL Guarded
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      disabled={busySlug === agent.slug}
                      onClick={() => triggerAction(agent.slug, "RUN")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-xs transition"
                    >
                      {busySlug === agent.slug ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Play className="h-3.5 w-3.5" />
                      )}
                      Run Now
                    </button>
                    <button
                      disabled={busySlug === agent.slug}
                      onClick={() => triggerAction(agent.slug, "TOGGLE_STATUS")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs border border-slate-700 transition"
                    >
                      <Pause className="h-3.5 w-3.5" />
                      {agent.status === "ACTIVE" ? "Pause" : "Resume"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
