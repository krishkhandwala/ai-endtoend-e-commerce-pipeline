"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { formatRelativeTime } from "@/lib/format";
import { Plug, RefreshCw, Shield, Power, Loader2 } from "lucide-react";

type Integration = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  status: string;
  accessScope: string;
  recordsSynced: number;
  lastSyncAt: string | null;
};

export default function IntegrationsPage() {
  const [items, setItems] = useState<Integration[]>([]);
  const [busySlug, setBusySlug] = useState<string | null>(null);

  async function loadIntegrations() {
    const res = await fetch("/api/integrations");
    const json = await res.json();
    setItems(json.integrations || []);
  }

  useEffect(() => {
    loadIntegrations();
  }, []);

  async function trigger(slug: string, action: "SYNC" | "TOGGLE") {
    setBusySlug(slug);
    try {
      await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, action }),
      });
      await loadIntegrations();
    } finally {
      setBusySlug(null);
    }
  }

  return (
    <AppShell
      title="Existing Stack Connectors"
      subtitle="Zero rip-and-replace: least-privilege connectors into your ERP, OMS, Q-Commerce portals & WhatsApp"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-slate-800 bg-[#0b1120] p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-emerald-400">
                    <Plug className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{item.name}</div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      {item.category}
                    </div>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                    item.status === "CONNECTED"
                      ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                      : "bg-slate-800 text-slate-400 border-slate-700"
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <p className="mt-3 text-xs text-slate-400 leading-relaxed">{item.description}</p>

              <div className="mt-3 rounded-lg bg-slate-900/70 border border-slate-800/80 p-2.5 flex items-start gap-2">
                <Shield className="h-3.5 w-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <div className="text-[11px] text-slate-300">
                  <span className="text-slate-500">Scope: </span>
                  {item.accessScope}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
              <div className="text-[11px] text-slate-500">
                {item.recordsSynced.toLocaleString()} synced · {formatRelativeTime(item.lastSyncAt)}
              </div>
              <div className="flex items-center gap-1.5">
                {item.status === "CONNECTED" && (
                  <button
                    disabled={busySlug === item.slug}
                    onClick={() => trigger(item.slug, "SYNC")}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-medium border border-emerald-500/30 transition"
                  >
                    {busySlug === item.slug ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3 w-3" />
                    )}
                    Sync
                  </button>
                )}
                <button
                  disabled={busySlug === item.slug}
                  onClick={() => trigger(item.slug, "TOGGLE")}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700 transition"
                >
                  <Power className="h-3 w-3" />
                  {item.status === "CONNECTED" ? "Disable" : "Connect"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
