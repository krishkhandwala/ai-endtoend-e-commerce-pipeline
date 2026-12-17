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
  Plug,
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
  oosAlerts: Array<{
    id: string;
    skuCode: string;
    productName: string;
    channel: string;
    region: string;
    availabilityPct: number;
    dailyAdSpend: number;
    adStatus: string;
  }>;
};

export default function DashboardPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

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

  async function handleDecision(id: string, decision: "APPROVED" | "REJECTED") {
    setBusyId(id);
    try {
      await fetch("/api/approvals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, decision }),
      });
      await loadOverview();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AppShell
      title="Operations Hub"
      subtitle="Real-time Agentic Commerce telemetry, HITL approvals, and pipeline health"
      actions={
        <button
          onClick={loadOverview}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Telemetry
        </button>
      }
    >
      {!data ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-slate-900 border border-slate-800" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {/* KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>AI Savings Generated</span>
                <Bot className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="mt-2 text-2xl font-bold text-white">
                {formatINR(data.kpis.totalSavings)}
              </div>
              <div className="mt-1 text-xs text-emerald-400">
                {data.kpis.activeAgents}/{data.kpis.totalAgents} autonomous agents active
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Pending HITL Approvals</span>
                <ShieldAlert className="h-4 w-4 text-amber-400" />
              </div>
              <div className="mt-2 text-2xl font-bold text-white">
                {data.kpis.pendingApprovalsCount}
              </div>
              <div className="mt-1 text-xs text-amber-400">
                Awaiting explicit human confirmation
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>O2C Claimable Discrepancies</span>
                <FileSpreadsheet className="h-4 w-4 text-cyan-400" />
              </div>
              <div className="mt-2 text-2xl font-bold text-white">
                {formatINR(data.kpis.totalDiscrepancy)}
              </div>
              <div className="mt-1 text-xs text-slate-400">
                Across {formatINR(data.kpis.totalPoValue)} total PO volume
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>OOS Ad Spend at Risk / Day</span>
                <TrendingDown className="h-4 w-4 text-rose-400" />
              </div>
              <div className="mt-2 text-2xl font-bold text-white">
                {formatINR(data.kpis.oosBurningSpend)}
              </div>
              <div className="mt-1 text-xs text-slate-400 flex items-center gap-1">
                <Plug className="h-3 w-3 text-emerald-400" />
                {data.kpis.connectedIntegrations}/{data.kpis.totalIntegrations} stack connectors live
              </div>
            </div>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* HITL Approval Queue */}
            <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-[#0b1120] p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Human-in-the-Loop Action Queue
                  </h2>
                  <p className="text-xs text-slate-400">
                    Review and approve AI-prepared actions before execution
                  </p>
                </div>
                <Link
                  href="/approvals"
                  className="text-xs text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {data.pendingApprovals.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-800 p-8 text-center text-sm text-slate-400">
                  All caught up! Zero pending approvals in the queue.
                </div>
              ) : (
                <div className="space-y-3">
                  {data.pendingApprovals.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              item.riskLevel === "HIGH"
                                ? "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                                : item.riskLevel === "MEDIUM"
                                ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                                : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                            }`}
                          >
                            {item.riskLevel} RISK
                          </span>
                          <span className="text-xs text-slate-400">
                            Impact: <strong className="text-slate-200">{formatINR(item.financialImpact)}</strong>
                          </span>
                        </div>
                        <div className="text-sm font-medium text-white">{item.title}</div>
                        <p className="text-xs text-slate-400">{item.description}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          disabled={busyId === item.id}
                          onClick={() => handleDecision(item.id, "APPROVED")}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-xs transition"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          disabled={busyId === item.id}
                          onClick={() => handleDecision(item.id, "REJECTED")}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 font-medium text-xs border border-slate-700 transition"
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

            {/* Live Audit Activity */}
            <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-white">Immutable Audit Feed</h2>
                <Link
                  href="/audit-log"
                  className="text-xs text-emerald-400 hover:text-emerald-300"
                >
                  Full Log
                </Link>
              </div>
              <div className="space-y-3">
                {data.recentLogs.slice(0, 7).map((log) => (
                  <div
                    key={log.id}
                    className="border-l-2 border-slate-700 pl-3 py-0.5 space-y-0.5"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span
                        className={
                          log.actorType === "HUMAN"
                            ? "text-amber-400 font-medium"
                            : "text-emerald-400 font-medium"
                        }
                      >
                        {log.actor}
                      </span>
                      <span className="text-slate-500">{formatRelativeTime(log.createdAt)}</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-snug">{log.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
