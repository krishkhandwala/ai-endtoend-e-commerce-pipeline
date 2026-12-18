"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { formatINR } from "@/lib/format";
import { TrendingUp, AlertTriangle, ShieldCheck, Truck } from "lucide-react";

type AnalyticsData = {
  summary: {
    totalGmv: number;
    totalLeakage: number;
    totalSavings: number;
    ndrAtRisk: number;
  };
  channelBreakdown: Array<{
    channel: string;
    gmv: number;
    leakage: number;
    dailyAdSpend: number;
    avgAvailability: number;
    netMarginPct: number;
  }>;
  trend: Array<{ label: string; gmv: number; saved: number }>;
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then(setData);
  }, []);

  const maxGmv = data ? Math.max(...data.trend.map((t) => t.gmv), 1) : 1;

  return (
    <AppShell
      title="Financial P&L & Margin Leakage"
      subtitle="Multi-channel GMV, short-supply deductions, ad efficiency, and AI-recovered contribution margin"
    >
      {!data ? (
        <div className="h-48 rounded-2xl bg-white border border-[#e6e4dc] animate-pulse" />
      ) : (
        <div className="space-y-6">
          {/* KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white border border-[#e6e4dc] p-5">
              <div className="flex items-center justify-between text-xs text-[#5a5f66]">
                <span>Tracked PO GMV</span>
                <TrendingUp className="h-4 w-4 text-[#111315]" />
              </div>
              <div className="mt-2 text-2xl font-mono font-semibold text-[#111315]">
                {formatINR(data.summary.totalGmv)}
              </div>
            </div>
            <div className="rounded-2xl bg-white border border-[#e6e4dc] p-5">
              <div className="flex items-center justify-between text-xs text-[#5a5f66]">
                <span>Active O2C Leakage</span>
                <AlertTriangle className="h-4 w-4 text-rose-600" />
              </div>
              <div className="mt-2 text-2xl font-mono font-semibold text-rose-700">
                {formatINR(data.summary.totalLeakage)}
              </div>
            </div>
            <div className="rounded-2xl bg-white border border-[#e6e4dc] p-5">
              <div className="flex items-center justify-between text-xs text-[#5a5f66]">
                <span>AI Savings Recovered</span>
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
              </div>
              <div className="mt-2 text-2xl font-mono font-semibold text-emerald-700">
                {formatINR(data.summary.totalSavings)}
              </div>
            </div>
            <div className="rounded-2xl bg-white border border-[#e6e4dc] p-5">
              <div className="flex items-center justify-between text-xs text-[#5a5f66]">
                <span>COD NDR Value at Risk</span>
                <Truck className="h-4 w-4 text-amber-600" />
              </div>
              <div className="mt-2 text-2xl font-mono font-semibold text-[#111315]">
                {formatINR(data.summary.ndrAtRisk)}
              </div>
            </div>
          </div>

          {/* 14-Day SVG Bar Chart */}
          <div className="rounded-2xl bg-white border border-[#e6e4dc] p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-base font-semibold text-[#111315]">
                  14-Day GMV Throughput vs. AI Savings
                </h2>
                <p className="text-xs text-[#5a5f66]">
                  Daily order volume alongside autonomous leakage protection
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#111315]" /> GMV
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" /> AI Saved
                </span>
              </div>
            </div>

            <div className="grid grid-cols-14 gap-2 items-end h-48 pt-4">
              {data.trend.map((t) => {
                const gmvPct = Math.max(12, Math.round((t.gmv / maxGmv) * 100));
                const savedPct = Math.max(8, Math.round((t.saved / maxGmv) * 100));
                return (
                  <div key={t.label} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <div className="w-full flex items-end justify-center gap-1 h-40">
                      <div
                        title={`GMV: ${formatINR(t.gmv)}`}
                        className="w-3 rounded-t bg-[#111315] transition-all"
                        style={{ height: `${gmvPct}%` }}
                      />
                      <div
                        title={`Saved: ${formatINR(t.saved)}`}
                        className="w-3 rounded-t bg-emerald-600 transition-all"
                        style={{ height: `${savedPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-[#8a8f98]">{t.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Channel P&L Table */}
          <div className="rounded-2xl bg-white border border-[#e6e4dc] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#e6e4dc]">
              <h2 className="text-base font-semibold text-[#111315]">Channel Contribution P&L</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#faf9f6] text-[11px] font-mono uppercase tracking-wider text-[#6e737b] border-b border-[#e6e4dc]">
                  <tr>
                    <th className="px-5 py-3">Channel</th>
                    <th className="px-5 py-3">PO GMV</th>
                    <th className="px-5 py-3">Short-Supply Leakage</th>
                    <th className="px-5 py-3">Daily Ad Spend</th>
                    <th className="px-5 py-3">Avg Dark-Store Stock</th>
                    <th className="px-5 py-3">Est. Net Margin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceae2]">
                  {data.channelBreakdown.map((ch) => (
                    <tr key={ch.channel} className="hover:bg-[#faf9f6]">
                      <td className="px-5 py-3.5 font-semibold text-[#111315]">{ch.channel}</td>
                      <td className="px-5 py-3.5 font-mono">{formatINR(ch.gmv)}</td>
                      <td className="px-5 py-3.5 font-mono text-rose-700">
                        {formatINR(ch.leakage)}
                      </td>
                      <td className="px-5 py-3.5 font-mono">{formatINR(ch.dailyAdSpend)}</td>
                      <td className="px-5 py-3.5 font-mono">{ch.avgAvailability}%</td>
                      <td className="px-5 py-3.5 font-mono font-semibold text-emerald-700">
                        {ch.netMarginPct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
