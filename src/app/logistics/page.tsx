"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { formatINR } from "@/lib/format";
import { MessageSquare, RotateCw, ShieldAlert, CheckCircle2, Loader2 } from "lucide-react";

type Shipment = {
  id: string;
  awbNumber: string;
  orderNumber: string;
  courier: string;
  customerName: string;
  city: string;
  paymentMode: string;
  orderValue: number;
  status: string;
  ndrReason: string | null;
  fakeAttemptScore: number;
  whatsappVerified: boolean;
};

export default function LogisticsPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [busyAwb, setBusyAwb] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/shipments");
    const json = await res.json();
    setShipments(json.shipments || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function act(awbNumber: string, action: "SEND_WHATSAPP" | "FORCE_REATTEMPT") {
    setBusyAwb(awbNumber);
    try {
      await fetch("/api/shipments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ awbNumber, action }),
      });
      await load();
    } finally {
      setBusyAwb(null);
    }
  }

  return (
    <AppShell
      title="Courier NDR & RTO Command Center"
      subtitle="Detect fake courier delivery attempts via GPS/call anomalies and rescue COD orders via WhatsApp"
    >
      <div className="rounded-2xl border border-[#e6e4dc] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#faf9f6] text-[11px] font-mono uppercase tracking-wider text-[#6e737b] border-b border-[#e6e4dc]">
              <tr>
                <th className="px-5 py-3.5">AWB / Order</th>
                <th className="px-5 py-3.5">Customer & City</th>
                <th className="px-5 py-3.5">Value / Mode</th>
                <th className="px-5 py-3.5">NDR Reason</th>
                <th className="px-5 py-3.5">Fake Attempt Score</th>
                <th className="px-5 py-3.5">Status & Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eceae2]">
              {shipments.map((s) => (
                <tr key={s.id} className="hover:bg-[#faf9f6]">
                  <td className="px-5 py-4">
                    <div className="font-mono text-xs font-semibold text-[#111315]">{s.awbNumber}</div>
                    <div className="text-xs text-[#6e737b]">
                      {s.courier} · {s.orderNumber}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="font-medium text-[#111315]">{s.customerName}</div>
                    <div className="text-xs text-[#6e737b]">{s.city}</div>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs">
                    <div className="font-semibold text-[#111315]">{formatINR(s.orderValue)}</div>
                    <div className="text-[#6e737b]">{s.paymentMode}</div>
                  </td>
                  <td className="px-5 py-4 text-xs text-[#4b5057] max-w-xs">
                    {s.ndrReason || "Delivered cleanly"}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-mono font-semibold px-2.5 py-1 rounded-full border ${
                        s.fakeAttemptScore >= 75
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : s.fakeAttemptScore >= 30
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200"
                      }`}
                    >
                      {s.fakeAttemptScore >= 75 && <ShieldAlert className="h-3 w-3" />}
                      {s.fakeAttemptScore}/100
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {s.status === "NDR_FLAGGED" ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          disabled={busyAwb === s.awbNumber}
                          onClick={() => act(s.awbNumber, "SEND_WHATSAPP")}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#075e54] hover:bg-[#064e46] text-white text-xs font-medium"
                        >
                          {busyAwb === s.awbNumber ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <MessageSquare className="h-3 w-3" />
                          )}
                          WhatsApp
                        </button>
                        <button
                          disabled={busyAwb === s.awbNumber}
                          onClick={() => act(s.awbNumber, "FORCE_REATTEMPT")}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#f6f5f0] border border-[#d4d1c7] text-[#111315] text-xs font-medium"
                        >
                          <RotateCw className="h-3 w-3" />
                          Re-attempt
                        </button>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> {s.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
