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
      if (json.executionResult) setToast(json.executionResult);
      await loadApprovals();
    } finally {
      setBusyId(null);
    }
  }

  const filtered = approvals.filter((a) => (filter === "ALL" ? true : a.status === filter));

  return (
    <AppShell
      title="Human-in-the-Loop Approvals"
      subtitle="Built for Control: every financial or customer-facing agent action pauses here for explicit sign-off"
      actions={
        <div className="flex items-center gap-1 bg-white border border-[#e6e4dc] rounded-lg p-1">
          {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                filter === tab
                  ? "bg-[#111315] text-white"
                  : "text-[#5a5f66] hover:text-[#111315]"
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
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
            <strong>Executed:</strong> {toast}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#e6e4dc] bg-white p-12 text-center">
            <ShieldCheck className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
            <p className="text-sm text-[#5a5f66]">No approval requests in this view.</p>
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[#e6e4dc] bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${
                      item.status === "PENDING"
                        ? "bg-amber-50 text-amber-700 border-amber-200"
                        : item.status === "APPROVED"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-rose-50 text-rose-700 border-rose-200"
                    }`}
                  >
                    {item.status}
                  </span>
                  <span className="text-[11px] font-mono text-[#6e737b]">
                    {item.actionType} · {item.targetEntity}
                  </span>
                  <span className="text-xs font-mono text-[#111315]">
                    Impact: <strong>{formatINR(item.financialImpact)}</strong>
                  </span>
                  <span className="text-[11px] font-mono text-[#8a8f98]">
                    {formatRelativeTime(item.createdAt)}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-[#111315]">{item.title}</h3>
                <p className="text-xs text-[#5a5f66] max-w-3xl leading-relaxed">{item.description}</p>
                {item.reviewedBy && (
                  <p className="text-[11px] text-[#6e737b] pt-1">
                    Reviewed by <strong className="text-[#111315]">{item.reviewedBy}</strong> —{" "}
                    {item.reviewNote}
                  </p>
                )}
              </div>

              {item.status === "PENDING" && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    disabled={busyId === item.id}
                    onClick={() => handleReview(item.id, "APPROVED")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111315] hover:bg-[#262a2e] disabled:opacity-50 text-white font-medium text-xs transition"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    Approve & Execute
                  </button>
                  <button
                    disabled={busyId === item.id}
                    onClick={() => handleReview(item.id, "REJECTED")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-[#f6f5f0] disabled:opacity-50 text-[#4b5057] font-medium text-xs border border-[#d4d1c7] transition"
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
