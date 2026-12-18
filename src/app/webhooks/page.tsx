"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { formatRelativeTime } from "@/lib/format";
import { Webhook, Send, Loader2, CheckCircle2 } from "lucide-react";

type WebhookEv = {
  id: string;
  source: string;
  eventType: string;
  status: string;
  payloadJson: string;
  responseMsg: string;
  latencyMs: number;
  createdAt: string;
};

const presets = [
  { source: "Zepto", eventType: "stock.dropped", label: "Fire Zepto Stockout Webhook (Triggers OOS Ad-Guard)" },
  { source: "Blinkit", eventType: "po.grn_mismatch", label: "Fire Blinkit GRN Mismatch Webhook (Triggers 3-Way Match)" },
  { source: "Unicommerce", eventType: "shipment.ndr_flagged", label: "Fire Unicommerce NDR Webhook (Triggers Courier Agent)" },
];

export default function WebhooksPage() {
  const [events, setEvents] = useState<WebhookEv[]>([]);
  const [firing, setFiring] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/webhooks");
    const json = await res.json();
    setEvents(json.events || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function fireWebhook(source: string, eventType: string) {
    setFiring(eventType);
    try {
      await fetch("/api/webhooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source,
          eventType,
          payload: { source, eventType, triggeredAt: new Date().toISOString() },
        }),
      });
      await load();
    } finally {
      setFiring(null);
    }
  }

  return (
    <AppShell
      title="Event Bus & Webhook Playground"
      subtitle="Simulate real-time inbound marketplace & OMS webhooks to trigger autonomous agent runs"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {presets.map((p) => (
            <button
              key={p.eventType}
              disabled={firing !== null}
              onClick={() => fireWebhook(p.source, p.eventType)}
              className="rounded-2xl border border-[#e6e4dc] bg-white hover:border-[#111315] p-5 text-left transition flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-[#f6f5f0] text-[#5a5f66] border border-[#e6e4dc]">
                  {p.source} · {p.eventType}
                </span>
                {firing === p.eventType ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#111315]" />
                ) : (
                  <Send className="h-4 w-4 text-[#111315]" />
                )}
              </div>
              <div className="text-sm font-semibold text-[#111315]">{p.label}</div>
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-[#e6e4dc] bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-[#e6e4dc] flex items-center gap-2 text-sm font-semibold text-[#111315]">
            <Webhook className="h-4 w-4" /> Recent Webhook Deliveries
          </div>
          <div className="divide-y divide-[#eceae2]">
            {events.map((ev) => (
              <div key={ev.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> {ev.status}
                    </span>
                    <span className="text-[#111315] font-semibold">{ev.source}</span>
                    <span className="text-[#6e737b]">{ev.eventType}</span>
                    <span className="text-[#8a8f98]">{ev.latencyMs}ms</span>
                  </div>
                  <p className="text-xs text-[#4b5057]">{ev.responseMsg}</p>
                </div>
                <div className="text-[11px] font-mono text-[#8a8f98] shrink-0">
                  {formatRelativeTime(ev.createdAt)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
