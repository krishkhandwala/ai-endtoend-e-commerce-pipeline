"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { formatINR, formatRelativeTime } from "@/lib/format";
import { CheckCircle2, XCircle, ShieldCheck } from "lucide-react";

type Approval = {
  id: string;
  title: string;
  description: string;
  agentSlug: string;
  actionType: string;
  financialImpact: number;
  riskLevel: string;
  targetEntity: string;
  status: string;
  reviewedBy: string | null;
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
};

export default function ApprovalsPage() {
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [filter, setFilter] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED">("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  async function loadApprovals() {
    const res = await fetch("/api/approvals");
    const json = await res.json();
    setApprovals(json.approvals || []);
  }

  useEffect(() => {
    loadApprovals();
  }, []);

  async function handleReview(id: string, decision: "APPROVED" | "REJECTED") {
    setBusyId(id);
    setToast(null);
    try {
      const res = await fetch("/api/approvals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, decision }),
      });
      const json = await res.json();
      if (json.executionResult) {
        setToast(json.executionResult);
      }
      await loadApprovals();
    } finally {
      setBusyId(null);
    }
  }

  const filtered = approvals.filter((a) => (filter === "ALL" ? true : a.status === filter));

  return (
    <AppShell
      title="Human-in-the-Loop Approvals"
      subtitle="Built for Control: every financial or customer-facing agent action pauses here for your explicit confirmation"
      actions={
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg p-1">
          {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                filter === tab
                  ? "bg-emerald-500 text-slate-950 font-semibold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      }
    >
      <div className="space-y-4">
        {toast && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
            <strong>Executed:</strong> {toast}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-[#0b1120] p-12 text-center">
            <ShieldCheck className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
            <p className="text-sm text-slate-300">No approval requests in this view.</p>
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-800 bg-[#0b1120] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      item.status === "PENDING"
                        ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                        : item.status === "APPROVED"
                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                        : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                    }`}
                  >
                    {item.status}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    {item.actionType} · {item.targetEntity}
                  </span>
                  <span className="text-xs text-slate-300">
                    Impact: <strong>{formatINR(item.financialImpact)}</strong>
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {formatRelativeTime(item.createdAt)}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                <p className="text-xs text-slate-400 max-w-3xl">{item.description}</p>
                {item.reviewedBy && (
                  <p className="text-[11px] text-slate-500 pt-1">
                    Reviewed by <strong className="text-slate-300">{item.reviewedBy}</strong> —{" "}
                    {item.reviewNote}
                  </p>
                )}
              </div>

              {item.status === "PENDING" && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    disabled={busyId === item.id}
                    onClick={() => handleReview(item.id, "APPROVED")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-xs transition"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve & Execute
                  </button>
                  <button
                    disabled={busyId === item.id}
                    onClick={() => handleReview(item.id, "REJECTED")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 font-medium text-xs border border-slate-700 transition"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </AppShell>
  );
}
