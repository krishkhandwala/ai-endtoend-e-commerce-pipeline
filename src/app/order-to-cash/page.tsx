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
  createdAt: string;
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
        <button
          onClick={() => setShowIngest((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition"
        >
          <Plus className="h-4 w-4" />
          Ingest & Parse New PO
        </button>
      }
    >
      <div className="space-y-6">
        {showIngest && (
          <form
            onSubmit={handleIngest}
            className="rounded-xl border border-emerald-500/30 bg-[#0b1120] p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-400">
              <FileSpreadsheet className="h-4 w-4" />
              PO-Parser AI Agent — Ingest Marketplace Purchase Order
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Channel</label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                  className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
                >
                  <option>Blinkit</option>
                  <option>Zepto</option>
                  <option>Swiggy Instamart</option>
                  <option>Amazon</option>
                  <option>Flipkart</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Destination Hub / FC</label>
                <input
                  value={warehouse}
                  onChange={(e) => setWarehouse(e.target.value)}
                  className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Target ERP</label>
                <select
                  value={erpTarget}
                  onChange={(e) => setErpTarget(e.target.value)}
                  className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
                >
                  <option>Tally Prime</option>
                  <option>SAP Business One</option>
                  <option>Zoho Books</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Raw PO Line Items (Format: SKU, Product Name, Quantity, Unit Price)
              </label>
              <textarea
                rows={3}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs font-mono text-slate-200"
              />
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowIngest(false)}
                className="px-4 py-2 rounded-lg text-xs text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-xs"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Parse PO & Queue ERP Approval
              </button>
            </div>
          </form>
        )}

        {/* PO Table */}
        <div className="rounded-xl border border-slate-800 bg-[#0b1120] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800">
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
              <tbody className="divide-y divide-slate-800/80">
                {pos.map((po) => (
                  <tr key={po.id} className="hover:bg-slate-900/50 transition">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-white">
                      {po.poNumber}
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-medium text-slate-200">{po.channel}</div>
                      <div className="text-xs text-slate-500">{po.warehouse}</div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-300">
                      {po.totalUnitsOrdered.toLocaleString()} /{" "}
                      <span className="text-slate-400">{po.totalUnitsGrn.toLocaleString()}</span>
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-200">
                      {formatINR(po.poAmount)}
                    </td>
                    <td className="px-5 py-4">
                      {po.discrepancyAmount > 0 ? (
                        <span className="inline-flex items-center gap-1 text-rose-400 font-semibold text-xs">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {formatINR(po.discrepancyAmount)}
                        </span>
                      ) : (
                        <span className="text-xs text-emerald-400">₹0</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`text-[11px] font-medium px-2.5 py-1 rounded-full border ${
                          po.status === "DISCREPANCY"
                            ? "bg-rose-500/10 text-rose-300 border-rose-500/30"
                            : po.status === "CLAIM_RAISED"
                            ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                            : po.status === "SETTLED" || po.status === "MATCHED"
                            ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                            : "bg-cyan-500/10 text-cyan-300 border-cyan-500/30"
                        }`}
                      >
                        {po.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 text-xs">
                        {po.erpSyncStatus === "SYNCED" ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <span className="h-2 w-2 rounded-full bg-amber-400" />
                        )}
                        <span className="text-slate-300">{po.erpTarget}</span>
                      </div>
                      <div className="text-[11px] text-slate-500">{po.erpSyncStatus}</div>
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
