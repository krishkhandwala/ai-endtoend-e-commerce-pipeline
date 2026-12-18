"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { formatINR } from "@/lib/format";
import { PackagePlus, AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";

type Forecast = {
  id: string;
  skuCode: string;
  productName: string;
  channel: string;
  hub: string;
  onHandUnits: number;
  dailyVelocity: number;
  daysOfCover: number;
  reorderPointDays: number;
  suggestedOrderQty: number;
  unitCost: number;
  status: string;
};

export default function InventoryPage() {
  const [forecasts, setForecasts] = useState<Forecast[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/inventory");
    const json = await res.json();
    setForecasts(json.forecasts || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function draftPo(id: string) {
    setBusyId(id);
    setToast(null);
    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (json.po) {
        setToast(
          `Drafted Replenishment PO #${json.po.poNumber} (${json.po.totalUnitsOrdered} units) & queued HITL Approval!`
        );
      }
      await load();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AppShell
      title="Dark-Store Inventory & Replenishment"
      subtitle="Velocity-based Days-of-Cover forecasting and 1-click AI replenishment PO drafting"
    >
      <div className="space-y-5">
        {toast && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
            {toast}
          </div>
        )}

        <div className="rounded-2xl border border-[#e6e4dc] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#faf9f6] text-[11px] font-mono uppercase tracking-wider text-[#6e737b] border-b border-[#e6e4dc]">
                <tr>
                  <th className="px-5 py-3.5">SKU & Product</th>
                  <th className="px-5 py-3.5">Channel / Dark Store</th>
                  <th className="px-5 py-3.5">On-Hand / Velocity</th>
                  <th className="px-5 py-3.5">Days of Cover</th>
                  <th className="px-5 py-3.5">Suggested Reorder</th>
                  <th className="px-5 py-3.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eceae2]">
                {forecasts.map((f) => (
                  <tr key={f.id} className="hover:bg-[#faf9f6]">
                    <td className="px-5 py-4">
                      <div className="font-mono text-xs font-semibold text-[#111315]">{f.skuCode}</div>
                      <div className="text-xs text-[#6e737b]">{f.productName}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-medium text-[#111315]">{f.channel}</div>
                      <div className="text-xs text-[#6e737b]">{f.hub}</div>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs">
                      <strong className="text-[#111315]">{f.onHandUnits}</strong> units ·{" "}
                      <span className="text-[#6e737b]">{f.dailyVelocity}/day</span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-mono font-semibold px-2.5 py-1 rounded-full border ${
                          f.daysOfCover < 3
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : f.daysOfCover < 7
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {f.daysOfCover < 3 && <AlertTriangle className="h-3 w-3" />}
                        {f.daysOfCover.toFixed(1)} days
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs">
                      {f.suggestedOrderQty > 0 ? (
                        <div>
                          <strong className="text-[#111315]">{f.suggestedOrderQty} units</strong>
                          <div className="text-[#6e737b]">
                            {formatINR(f.suggestedOrderQty * f.unitCost)}
                          </div>
                        </div>
                      ) : (
                        <span className="text-emerald-700">Stocked</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      {f.status === "PO_DRAFTED" ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> PO Drafted
                        </span>
                      ) : f.suggestedOrderQty > 0 ? (
                        <button
                          disabled={busyId === f.id}
                          onClick={() => draftPo(f.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111315] hover:bg-[#262a2e] disabled:opacity-50 text-white text-xs font-medium transition"
                        >
                          {busyId === f.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <PackagePlus className="h-3.5 w-3.5" />
                          )}
                          Draft Replenishment PO
                        </button>
                      ) : (
                        <span className="text-xs text-[#8a8f98]">No action</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
