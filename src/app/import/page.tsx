"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import {
  UploadCloud,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  Trash2,
  Loader2,
  AlertTriangle,
} from "lucide-react";

type ImportResult = {
  ok?: boolean;
  imported?: number;
  flaggedCount?: number;
  totalImpactInr?: number;
  message?: string;
  error?: string;
};

export default function ImportExportPage() {
  const [importType, setImportType] = useState<"PURCHASE_ORDERS" | "ADS_INVENTORY">(
    "PURCHASE_ORDERS"
  );
  const [csvText, setCsvText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [clearExisting, setClearExisting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);

  function handleFile(file: File) {
    setFileName(file.name);
    setResult(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      setCsvText(String(e.target?.result || ""));
    };
    reader.readAsText(file);
  }

  async function handleImport() {
    if (!csvText.trim()) return;
    setSubmitting(true);
    setResult(null);
    try {
      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csvText, type: importType, clearExisting }),
      });
      const json = await res.json();
      setResult(json);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleClearWorkspace() {
    if (!confirm("Clear all sample operational data so you can work purely with your own files?")) {
      return;
    }
    setResetting(true);
    setResult(null);
    try {
      const res = await fetch("/api/workspace/reset", { method: "POST" });
      const json = await res.json();
      setResult({ ok: true, message: json.message });
    } finally {
      setResetting(false);
    }
  }

  const previewLines = csvText
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .slice(0, 6);

  return (
    <AppShell
      title="Import & Export Real Data"
      subtitle="Upload your own PO/GRN or Ad-Spend/Stock CSVs, run automated 3-way reconciliation & OOS detection, and download actionable reports"
      actions={
        <button
          onClick={handleClearWorkspace}
          disabled={resetting}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-medium transition"
        >
          {resetting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
          Clear Sample Data
        </button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Upload & Ingest */}
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-2xl border border-[#e6e4dc] bg-white p-6 space-y-5">
            {/* Type Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 bg-[#f6f5f0] border border-[#e6e4dc] rounded-lg p-1">
                <button
                  onClick={() => {
                    setImportType("PURCHASE_ORDERS");
                    setResult(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition ${
                    importType === "PURCHASE_ORDERS"
                      ? "bg-[#111315] text-white"
                      : "text-[#5a5f66] hover:text-[#111315]"
                  }`}
                >
                  1. PO & GRN Reconciliation CSV
                </button>
                <button
                  onClick={() => {
                    setImportType("ADS_INVENTORY");
                    setResult(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition ${
                    importType === "ADS_INVENTORY"
                      ? "bg-[#111315] text-white"
                      : "text-[#5a5f66] hover:text-[#111315]"
                  }`}
                >
                  2. SKU Stock & Ad Spend CSV
                </button>
              </div>

              <a
                href={
                  importType === "PURCHASE_ORDERS"
                    ? "/api/export?type=template-po"
                    : "/api/export?type=template-ads"
                }
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111315] hover:underline"
              >
                <Download className="h-3.5 w-3.5" />
                Download Template CSV
              </a>
            </div>

            {/* Drag & Drop Zone */}
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) handleFile(file);
              }}
              className="block rounded-xl border-2 border-dashed border-[#d4d1c7] hover:border-[#111315] bg-[#faf9f6] p-8 text-center cursor-pointer transition"
            >
              <input
                type="file"
                accept=".csv,.txt"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
              <UploadCloud className="h-8 w-8 text-[#111315] mx-auto mb-2" />
              <div className="text-sm font-semibold text-[#111315]">
                {fileName ? `Loaded: ${fileName}` : "Drop your CSV file here or click to browse"}
              </div>
              <p className="text-xs text-[#6e737b] mt-1">
                Auto-maps standard Blinkit, Zepto, Amazon, Flipkart & Tally column headers
              </p>
            </label>

            {/* Direct Paste Area */}
            <div>
              <label className="block text-xs font-medium text-[#5a5f66] mb-1.5">
                Or paste CSV data directly:
              </label>
              <textarea
                rows={5}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={
                  importType === "PURCHASE_ORDERS"
                    ? "po_number,channel,warehouse,sku,product_name,ordered_qty,grn_qty,unit_price\nBL-901,Blinkit,BLR-Hub,SKU-01,Whey 1kg,500,420,650"
                    : "sku_code,product_name,channel,region,availability_pct,daily_ad_spend,roas,brand_price\nSKU-01,Whey 1kg,Blinkit,Bengaluru,14,18000,1.2,2199"
                }
                className="w-full rounded-xl bg-[#faf9f6] border border-[#e6e4dc] px-3.5 py-2.5 text-xs font-mono text-[#111315] focus:outline-none focus:border-[#111315]"
              />
            </div>

            {previewLines.length > 1 && (
              <div className="rounded-xl bg-[#faf9f6] border border-[#eceae2] p-3 text-[11px] font-mono text-[#4b5057] overflow-x-auto">
                <div className="text-[10px] uppercase tracking-wider text-[#6e737b] mb-1">
                  Preview ({csvText.trim().split(/\r?\n/).length - 1} data rows detected)
                </div>
                {previewLines.map((line, i) => (
                  <div key={i} className={i === 0 ? "font-semibold text-[#111315]" : ""}>
                    {line}
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#eceae2]">
              <label className="flex items-center gap-2 text-xs text-[#4b5057] cursor-pointer">
                <input
                  type="checkbox"
                  checked={clearExisting}
                  onChange={(e) => setClearExisting(e.target.checked)}
                />
                Replace existing rows with only this file
              </label>

              <button
                onClick={handleImport}
                disabled={submitting || !csvText.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111315] hover:bg-[#262a2e] disabled:opacity-50 text-white text-xs font-semibold transition"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileSpreadsheet className="h-4 w-4" />
                )}
                Ingest, Reconcile & Queue Approvals
              </button>
            </div>

            {result && (
              <div
                className={`rounded-xl px-4 py-3 text-xs font-medium flex items-start gap-2 border ${
                  result.error
                    ? "bg-rose-50 border-rose-200 text-rose-800"
                    : "bg-emerald-50 border-emerald-200 text-emerald-900"
                }`}
              >
                {result.error ? (
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                )}
                <span>{result.error || result.message}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Actionable Exports */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#e6e4dc] bg-white p-6 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[#111315]">Actionable Report Exports</h2>
              <p className="text-xs text-[#5a5f66] mt-0.5">
                Download live, ready-to-upload CSV packets generated from your current workspace
              </p>
            </div>

            <div className="space-y-3">
              <a
                href="/api/export?type=claims"
                className="block rounded-xl border border-[#e6e4dc] hover:border-[#111315] bg-[#faf9f6] p-4 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#111315]">
                    Short-Supply Dispute Claims
                  </span>
                  <Download className="h-4 w-4 text-[#111315]" />
                </div>
                <p className="text-[11px] text-[#5a5f66] mt-1">
                  All POs with GRN shortages & exact INR claim amounts for portal upload.
                </p>
              </a>

              <a
                href="/api/export?type=ad-pause"
                className="block rounded-xl border border-[#e6e4dc] hover:border-[#111315] bg-[#faf9f6] p-4 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#111315]">
                    OOS Ad-Pause Action List
                  </span>
                  <Download className="h-4 w-4 text-[#111315]" />
                </div>
                <p className="text-[11px] text-[#5a5f66] mt-1">
                  SKUs under 35% dark-store availability burning daily ad spend.
                </p>
              </a>

              <a
                href="/api/export?type=purchase-orders"
                className="block rounded-xl border border-[#e6e4dc] hover:border-[#111315] bg-[#faf9f6] p-4 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#111315]">
                    Full Reconciled PO Ledger
                  </span>
                  <Download className="h-4 w-4 text-[#111315]" />
                </div>
                <p className="text-[11px] text-[#5a5f66] mt-1">
                  Complete PO-to-GRN-to-ERP sync ledger ready for Tally or SAP import.
                </p>
              </a>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
