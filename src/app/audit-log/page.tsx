"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { formatRelativeTime } from "@/lib/format";

type AuditEntry = {
  id: string;
  actor: string;
  actorType: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
};

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [actorFilter, setActorFilter] = useState("ALL");

  async function loadLogs(filter: string) {
    const res = await fetch(`/api/audit-logs?actorType=${filter}`);
    const json = await res.json();
    setLogs(json.logs || []);
  }

  useEffect(() => {
    loadLogs(actorFilter);
  }, [actorFilter]);

  return (
    <AppShell
      title="Immutable Audit Ledger"
      subtitle="Every AI agent run, data sync, and human approval logged with full attribution"
      actions={
        <div className="flex items-center gap-1 bg-white border border-[#e6e4dc] rounded-lg p-1">
          {["ALL", "AGENT", "HUMAN", "SYSTEM"].map((type) => (
            <button
              key={type}
              onClick={() => setActorFilter(type)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                actorFilter === type
                  ? "bg-[#111315] text-white"
                  : "text-[#5a5f66] hover:text-[#111315]"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      }
    >
      <div className="rounded-2xl border border-[#e6e4dc] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#faf9f6] text-[11px] font-mono uppercase tracking-wider text-[#6e737b] border-b border-[#e6e4dc]">
              <tr>
                <th className="px-5 py-3.5">Time</th>
                <th className="px-5 py-3.5">Actor</th>
                <th className="px-5 py-3.5">Action</th>
                <th className="px-5 py-3.5">Entity</th>
                <th className="px-5 py-3.5">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eceae2]">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-[#faf9f6] transition">
                  <td className="px-5 py-3.5 font-mono text-xs text-[#6e737b] whitespace-nowrap">
                    {formatRelativeTime(log.createdAt)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="text-xs font-semibold text-[#111315]">{log.actor}</div>
                    <span
                      className={`text-[10px] font-mono font-semibold ${
                        log.actorType === "HUMAN"
                          ? "text-amber-700"
                          : log.actorType === "AGENT"
                          ? "text-emerald-700"
                          : "text-[#5a5f66]"
                      }`}
                    >
                      {log.actorType}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[11px] text-[#2b2f36]">{log.action}</td>
                  <td className="px-5 py-3.5 text-xs">
                    <span className="font-mono font-medium text-[#111315]">{log.entityId}</span>
                    <div className="text-[10px] font-mono text-[#8a8f98]">{log.entityType}</div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#4b5057] max-w-md">{log.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
