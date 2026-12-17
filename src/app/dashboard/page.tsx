"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { formatINR, formatRelativeTime } from "@/lib/format";
import {
  ShieldAlert,
  Bot,
  FileSpreadsheet,
  TrendingDown,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ArrowRight,
  Zap,
  MessageSquare,
  Plug,
  Loader2,
} from "lucide-react";

type OverviewData = {
  kpis: {
    totalPoValue: number;
    totalDiscrepancy: number;
    pendingApprovalsCount: number;
    activeAgents: number;
    totalAgents: number;
    totalSavings: number;
    oosBurningSpend: number;
    connectedIntegrations: number;
    totalIntegrations: number;
  };
  pendingApprovals: Array<{
    id: string;
    title: string;
    description: string;
    actionType: string;
    financialImpact: number;
    riskLevel: string;
    targetEntity: string;
    createdAt: string;
  }>;
  recentLogs: Array<{
    id: string;
    actor: string;
    actorType: string;
    action: string;
    summary: string;
    createdAt: string;
  }>;
};

export default function DashboardPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  async function loadOverview() {
    setLoading(true);
    try {
      const res = await fetch("/api/overview");
      const json = await res.json();
      setData(json);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOverview();
  }, []);

  async function handleSimulateIncident() {
    setSimulating(true);
    setToast(null);
    try {
      const res = await fetch("/api/simulate-incident", { method: "POST" });
      const json = await res.json();
      if (json.message) setToast(json.message);
      await loadOverview();
    } finally {
      setSimulating(false);
    }
  }

  async function handleDecision(id: string, decision: "APPROVED" | "REJECTED") {
    setBusyId(id);
    setToast(null);
    try {
      const res = await fetch("/api/approvals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, decision }),
      });
      const json = await res.json();
      if (json.executionResult) setToast(json.executionResult);
      await loadOverview();
    } finally {
      setBusyId(null);
    }
  }

  const topApproval = data?.pendingApprovals?.[0];

  return (
    <AppShell
      title="Command Center"
      subtitle="Live autonomous commerce pipeline, human-in-the-loop governance & financial telemetry"
      actions={
        <>
          <button
            onClick={handleSimulateIncident}
            disabled={simulating}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#111315] hover:bg-[#262a2e] disabled:opacity-50 text-white text-xs font-medium transition shadow-xs"
          >
            {simulating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Zap className="h-3.5 w-3.5 text-amber-400" />
            )}
            Simulate Live Commerce Shock
          </button>
          <button
            onClick={loadOverview}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-[#faf9f6] text-xs font-medium text-[#111315] border border-[#e6e4dc] transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </>
      }
    >
      {!data ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-white border border-[#e6e4dc]" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {toast && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900 flex items-center justify-between">
              <span>{toast}</span>
              <button onClick={() => setToast(null)} className="text-emerald-700 hover:underline">
                Dismiss
              </button>
            </div>
          )}

          {/* 4-Stage Live Pipeline Visualizer */}
          <div className="rounded-2xl bg-white border border-[#e6e4dc] p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="text-[11px] font-mono uppercase tracking-widest text-[#6e737b]">
                Live End-to-End Agentic Pipeline
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
                Real-time telemetry synced
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {[
                {
                  step: "01",
                  title: "Stack Ingestion",
                  metric: `${data.kpis.connectedIntegrations}/${data.kpis.totalIntegrations} Connectors`,
                  desc: "Blinkit, Zepto, Amazon, Tally, SAP",
                  href: "/integrations",
                },
                {
                  step: "02",
                  title: "SOP Agents",
                  metric: `${data.kpis.activeAgents} Active Agents`,
                  desc: "PO parsing, 3-way match, OOS guard",
                  href: "/agents",
                },
                {
                  step: "03",
                  title: "HITL Control Gate",
                  metric: `${data.kpis.pendingApprovalsCount} Pending Sign-off`,
                  desc: "Paused for human confirmation",
                  href: "/approvals",
                  highlight: data.kpis.pendingApprovalsCount > 0,
                },
                {
                  step: "04",
                  title: "Verified Impact",
                  metric: formatINR(data.kpis.totalSavings),
                  desc: "Cumulative leakage prevented",
                  href: "/audit-log",
                },
              ].map((stage) => (
                <Link
                  key={stage.step}
                  href={stage.href}
                  className={`group rounded-xl p-4 border transition ${
                    stage.highlight
                      ? "bg-amber-50/70 border-amber-200 hover:border-amber-300"
                      : "bg-[#faf9f6] border-[#e6e4dc] hover:border-[#111315]"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#6e737b]">
                    <span>STAGE {stage.step}</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition text-[#111315]" />
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-[#111315]">{stage.title}</div>
                  <div className="mt-1 text-base font-mono font-bold text-[#111315]">
                    {stage.metric}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#5a5f66]">{stage.desc}</div>
                </Link>
              ))}
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-[#e6e4dc] bg-white p-5">
              <div className="flex items-center justify-between text-xs text-[#5a5f66]">
                <span>AI Savings Generated</span>
                <Bot className="h-4 w-4 text-emerald-700" />
              </div>
              <div className="mt-2 text-2xl font-mono font-semibold text-[#111315]">
                {formatINR(data.kpis.totalSavings)}
              </div>
              <div className="mt-1 text-xs text-emerald-700 font-medium">
                Across {data.kpis.activeAgents} autonomous agents
              </div>
            </div>

            <div className="rounded-2xl border border-[#e6e4dc] bg-white p-5">
              <div className="flex items-center justify-between text-xs text-[#5a5f66]">
                <span>Pending HITL Approvals</span>
                <ShieldAlert className="h-4 w-4 text-amber-600" />
              </div>
              <div className="mt-2 text-2xl font-mono font-semibold text-[#111315]">
                {data.kpis.pendingApprovalsCount}
              </div>
              <div className="mt-1 text-xs text-amber-700 font-medium">
                Money & customer actions gated
              </div>
            </div>

            <div className="rounded-2xl border border-[#e6e4dc] bg-white p-5">
              <div className="flex items-center justify-between text-xs text-[#5a5f66]">
                <span>Claimable O2C Discrepancies</span>
                <FileSpreadsheet className="h-4 w-4 text-[#111315]" />
              </div>
              <div className="mt-2 text-2xl font-mono font-semibold text-[#111315]">
                {formatINR(data.kpis.totalDiscrepancy)}
              </div>
              <div className="mt-1 text-xs text-[#5a5f66]">
                Of {formatINR(data.kpis.totalPoValue)} total PO volume
              </div>
            </div>

            <div className="rounded-2xl border border-[#e6e4dc] bg-white p-5">
              <div className="flex items-center justify-between text-xs text-[#5a5f66]">
                <span>OOS Ad Spend at Risk / Day</span>
                <TrendingDown className="h-4 w-4 text-rose-600" />
              </div>
              <div className="mt-2 text-2xl font-mono font-semibold text-[#111315]">
                {formatINR(data.kpis.oosBurningSpend)}
              </div>
              <div className="mt-1 text-xs text-[#5a5f66] flex items-center gap-1">
                <Plug className="h-3 w-3 text-emerald-700" />
                {data.kpis.connectedIntegrations} stack connectors live
              </div>
            </div>
          </div>

          {/* Main Workspace Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* HITL Queue */}
            <div className="lg:col-span-7 rounded-2xl border border-[#e6e4dc] bg-white p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-semibold text-[#111315]">
                    Human-in-the-Loop Action Queue
                  </h2>
                  <p className="text-xs text-[#5a5f66]">
                    Approve to execute downstream ERP, Portal & Ad actions immediately
                  </p>
                </div>
                <Link
                  href="/approvals"
                  className="text-xs font-medium text-[#111315] hover:underline inline-flex items-center gap-1"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {data.pendingApprovals.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#e6e4dc] p-10 text-center text-sm text-[#5a5f66]">
                  All clear! Click <strong>Simulate Live Commerce Shock</strong> above to test a new
                  end-to-end incident.
                </div>
              ) : (
                <div className="space-y-3">
                  {data.pendingApprovals.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#e6e4dc] bg-[#faf9f6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${
                              item.riskLevel === "HIGH"
                                ? "bg-rose-50 text-rose-700 border-rose-200"
                                : item.riskLevel === "MEDIUM"
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-emerald-50 text-emerald-700 border-emerald-200"
                            }`}
                          >
                            {item.riskLevel} RISK
                          </span>
                          <span className="text-xs font-mono text-[#5a5f66]">
                            Impact: <strong className="text-[#111315]">{formatINR(item.financialImpact)}</strong>
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-[#111315]">{item.title}</div>
                        <p className="text-xs text-[#5a5f66] leading-relaxed">{item.description}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          disabled={busyId === item.id}
                          onClick={() => handleDecision(item.id, "APPROVED")}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111315] hover:bg-[#262a2e] disabled:opacity-50 text-white font-medium text-xs transition"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          Approve
                        </button>
                        <button
                          disabled={busyId === item.id}
                          onClick={() => handleDecision(item.id, "REJECTED")}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#f6f5f0] disabled:opacity-50 text-[#4b5057] font-medium text-xs border border-[#d4d1c7] transition"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: WhatsApp HITL Mirror + Audit Feed */}
            <div className="lg:col-span-5 space-y-6">
              {topApproval && (
                <div className="rounded-2xl border border-[#dcd6c8] bg-[#efeae2] p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#075e54]">
                      <MessageSquare className="h-4 w-4" />
                      Live WhatsApp HITL Prompt
                    </span>
                    <span className="text-[10px] font-mono text-[#5a5f66]">Sent to Ops Lead</span>
                  </div>
                  <div className="rounded-xl bg-white p-4 shadow-2xs space-y-2.5">
                    <div className="text-xs font-semibold text-[#111315]">{topApproval.title}</div>
                    <p className="text-xs text-[#4b5057] leading-relaxed">
                      {topApproval.description}
                    </p>
                    <div className="pt-2 flex items-center gap-2 border-t border-[#eceae2]">
                      <button
                        disabled={busyId === topApproval.id}
                        onClick={() => handleDecision(topApproval.id, "APPROVED")}
                        className="flex-1 py-2 rounded-lg bg-[#075e54] hover:bg-[#064e46] text-white text-xs font-medium transition"
                      >
                        ✓ Reply YES to Execute
                      </button>
                      <button
                        disabled={busyId === topApproval.id}
                        onClick={() => handleDecision(topApproval.id, "REJECTED")}
                        className="px-3 py-2 rounded-lg bg-[#f6f5f0] text-[#5a5f66] text-xs font-medium"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-[#e6e4dc] bg-white p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-[#111315]">Immutable Audit Ledger</h2>
                  <Link href="/audit-log" className="text-xs font-medium text-[#111315] hover:underline">
                    Full Log
                  </Link>
                </div>
                <div className="space-y-3.5">
                  {data.recentLogs.slice(0, 6).map((log) => (
                    <div key={log.id} className="border-l-2 border-[#e6e4dc] pl-3 py-0.5 space-y-0.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span
                          className={
                            log.actorType === "HUMAN"
                              ? "text-amber-700 font-semibold"
                              : "text-emerald-700 font-semibold"
                          }
                        >
                          {log.actor}
                        </span>
                        <span className="font-mono text-[#8a8f98]">
                          {formatRelativeTime(log.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-[#4b5057] leading-snug">{log.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
