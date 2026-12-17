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
      title="Stack Connectors"
      subtitle="Zero rip-and-replace: least-privilege connectors into your ERP, OMS, Q-Commerce portals & WhatsApp"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-[#e6e4dc] bg-white p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-lg bg-[#f6f5f0] border border-[#e6e4dc] flex items-center justify-center text-[#111315]">
                    <Plug className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#111315]">{item.name}</div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#6e737b]">
                      {item.category}
                    </div>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${
                    item.status === "CONNECTED"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <p className="mt-3 text-xs text-[#5a5f66] leading-relaxed">{item.description}</p>

              <div className="mt-3 rounded-lg bg-[#faf9f6] border border-[#eceae2] p-2.5 flex items-start gap-2">
                <Shield className="h-3.5 w-3.5 text-[#111315] shrink-0 mt-0.5" />
                <div className="text-[11px] text-[#4b5057]">
                  <span className="text-[#8a8f98]">Scope: </span>
                  {item.accessScope}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#eceae2] flex items-center justify-between gap-2">
              <div className="text-[11px] font-mono text-[#6e737b]">
                {item.recordsSynced.toLocaleString()} synced · {formatRelativeTime(item.lastSyncAt)}
              </div>
              <div className="flex items-center gap-1.5">
                {item.status === "CONNECTED" && (
                  <button
                    disabled={busySlug === item.slug}
                    onClick={() => trigger(item.slug, "SYNC")}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#111315] hover:bg-[#262a2e] text-white text-xs font-medium transition"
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
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#f6f5f0] text-[#4b5057] text-xs border border-[#d4d1c7] transition"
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
