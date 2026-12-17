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
      title="Immutable Audit Trail"
      subtitle="Every AI agent run, data sync, and human approval logged with full attribution"
      actions={
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg p-1">
          {["ALL", "AGENT", "HUMAN", "SYSTEM"].map((type) => (
            <button
              key={type}
              onClick={() => setActorFilter(type)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                actorFilter === type
                  ? "bg-emerald-500 text-slate-950 font-semibold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      }
    >
      <div className="rounded-xl border border-slate-800 bg-[#0b1120] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Time</th>
                <th className="px-5 py-3.5">Actor</th>
                <th className="px-5 py-3.5">Action</th>
                <th className="px-5 py-3.5">Entity</th>
                <th className="px-5 py-3.5">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-900/50 transition">
                  <td className="px-5 py-3.5 text-xs text-slate-400 whitespace-nowrap">
                    {formatRelativeTime(log.createdAt)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="text-xs font-medium text-white">{log.actor}</div>
                    <span
                      className={`text-[10px] font-semibold ${
                        log.actorType === "HUMAN"
                          ? "text-amber-400"
                          : log.actorType === "AGENT"
                          ? "text-emerald-400"
                          : "text-cyan-400"
                      }`}
                    >
                      {log.actorType}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[11px] text-slate-300">
                    {log.action}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-400">
                    <span className="font-mono text-slate-200">{log.entityId}</span>
                    <div className="text-[10px] text-slate-500">{log.entityType}</div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-300 max-w-md">{log.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
