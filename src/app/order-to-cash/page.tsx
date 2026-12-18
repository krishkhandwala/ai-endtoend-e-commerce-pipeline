"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { formatINR } from "@/lib/format";
import { Plus, FileSpreadsheet, AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";

type PurchaseOrder = {
  id: string;
  poNumber: string;
  channel: string;
  warehouse: string;
  skuCount: number;
  totalUnitsOrdered: number;
  totalUnitsGrn: number;
  poAmount: number;
  grnAmount: number;
  discrepancyAmount: number;
  status: string;
  erpSyncStatus: string;
  erpTarget: string;
};

export default function OrderToCashPage() {
  const [pos, setPos] = useState<PurchaseOrder[]>([]);
  const [showIngest, setShowIngest] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [channel, setChannel] = useState("Blinkit");
  const [warehouse, setWarehouse] = useState("BLR-Koramangala-Hub-07");
  const [erpTarget, setErpTarget] = useState("Tally Prime");
  const [rawText, setRawText] = useState(
    "TA-PROT-CHOC-1KG, Whey Isolate Chocolate 1kg, 300, 650\nTA-MUESLI-BERRY-500G, Protein Muesli Berry 500g, 400, 220"
  );

  async function loadPos() {
    const res = await fetch("/api/purchase-orders");
    const json = await res.json();
    setPos(json.purchaseOrders || []);
  }

  useEffect(() => {
    loadPos();
  }, []);

  async function handleIngest(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/purchase-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, warehouse, erpTarget, rawText }),
      });
      if (res.ok) {
        setShowIngest(false);
        await loadPos();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell
      title="Order-to-Cash Automation"
      subtitle="Automated PO parsing, 3-way GRN & payout reconciliation, and ERP voucher sync"
      actions={
        <div className="flex items-center gap-2">
          <a
            href="/api/export?type=claims"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-[#faf9f6] text-[#111315] border border-[#e6e4dc] font-medium text-xs transition"
          >
            Export Claims CSV
          </a>
          <button
            onClick={() => setShowIngest((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#111315] hover:bg-[#262a2e] text-white font-medium text-xs transition"
          >
            <Plus className="h-4 w-4" />
            Ingest & Parse New PO
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {showIngest && (
          <form
            onSubmit={handleIngest}
            className="rounded-2xl border border-[#111315] bg-white p-6 space-y-4 shadow-sm"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-[#111315]">
              <FileSpreadsheet className="h-4 w-4" />
              PO-Parser AI Agent — Ingest Marketplace Purchase Order
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[#5a5f66] mb-1">Channel</label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                  className="w-full rounded-lg bg-[#faf9f6] border border-[#e6e4dc] px-3 py-2 text-sm text-[#111315]"
                >
                  <option>Blinkit</option>
                  <option>Zepto</option>
                  <option>Swiggy Instamart</option>
                  <option>Amazon</option>
                  <option>Flipkart</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#5a5f66] mb-1">Destination Hub / FC</label>
                <input
                  value={warehouse}
                  onChange={(e) => setWarehouse(e.target.value)}
                  className="w-full rounded-lg bg-[#faf9f6] border border-[#e6e4dc] px-3 py-2 text-sm text-[#111315]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-[#5a5f66] mb-1">Target ERP</label>
                <select
                  value={erpTarget}
                  onChange={(e) => setErpTarget(e.target.value)}
                  className="w-full rounded-lg bg-[#faf9f6] border border-[#e6e4dc] px-3 py-2 text-sm text-[#111315]"
                >
                  <option>Tally Prime</option>
                  <option>SAP Business One</option>
                  <option>Zoho Books</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#5a5f66] mb-1">
                Raw PO Line Items (SKU, Product Name, Quantity, Unit Price)
              </label>
              <textarea
                rows={3}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                className="w-full rounded-lg bg-[#faf9f6] border border-[#e6e4dc] px-3 py-2 text-xs font-mono text-[#111315]"
              />
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowIngest(false)}
                className="px-4 py-2 rounded-lg text-xs text-[#5a5f66] hover:text-[#111315]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#111315] hover:bg-[#262a2e] disabled:opacity-50 text-white font-medium text-xs"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Parse PO & Queue ERP Approval
              </button>
            </div>
          </form>
        )}

        <div className="rounded-2xl border border-[#e6e4dc] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#faf9f6] text-[11px] font-mono uppercase tracking-wider text-[#6e737b] border-b border-[#e6e4dc]">
                <tr>
                  <th className="px-5 py-3.5">PO Number</th>
                  <th className="px-5 py-3.5">Channel & Hub</th>
                  <th className="px-5 py-3.5">Ordered / GRN</th>
                  <th className="px-5 py-3.5">PO Amount</th>
                  <th className="px-5 py-3.5">Discrepancy</th>
                  <th className="px-5 py-3.5">Reconciliation</th>
                  <th className="px-5 py-3.5">ERP Sync</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eceae2]">
                {pos.map((po) => (
                  <tr key={po.id} className="hover:bg-[#faf9f6] transition">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-[#111315]">
                      {po.poNumber}
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-medium text-[#111315]">{po.channel}</div>
                      <div className="text-xs text-[#6e737b]">{po.warehouse}</div>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-[#111315]">
                      {po.totalUnitsOrdered.toLocaleString()} /{" "}
                      <span className="text-[#6e737b]">{po.totalUnitsGrn.toLocaleString()}</span>
                    </td>
                    <td className="px-5 py-4 font-mono font-medium text-[#111315]">
                      {formatINR(po.poAmount)}
                    </td>
                    <td className="px-5 py-4">
                      {po.discrepancyAmount > 0 ? (
                        <span className="inline-flex items-center gap-1 text-rose-700 font-mono font-semibold text-xs">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {formatINR(po.discrepancyAmount)}
                        </span>
                      ) : (
                        <span className="text-xs font-mono text-emerald-700">₹0</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full border ${
                          po.status === "DISCREPANCY"
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : po.status === "CLAIM_RAISED"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : po.status === "SETTLED" || po.status === "MATCHED"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {po.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 text-xs">
                        {po.erpSyncStatus === "SYNCED" ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <span className="h-2 w-2 rounded-full bg-amber-500" />
                        )}
                        <span className="text-[#111315] font-medium">{po.erpTarget}</span>
                      </div>
                      <div className="text-[11px] text-[#6e737b]">{po.erpSyncStatus}</div>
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
