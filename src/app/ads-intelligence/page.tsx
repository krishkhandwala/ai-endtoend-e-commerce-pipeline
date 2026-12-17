"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { formatINR, formatRelativeTime } from "@/lib/format";
import { Radar, ShieldAlert, PauseCircle, CheckCircle2, Loader2 } from "lucide-react";

type SkuMetric = {
  id: string;
  skuCode: string;
  productName: string;
  channel: string;
  region: string;
  availabilityPct: number;
  stockStatus: string;
  dailyAdSpend: number;
  roas: number;
  adStatus: string;
  searchRank: number;
  brandPrice: number;
  competitorName: string;
  competitorPrice: number;
  buyBoxWon: boolean;
  lastScrapedAt: string;
};

export default function AdsIntelligencePage() {
  const [metrics, setMetrics] = useState<SkuMetric[]>([]);
  const [scraping, setScraping] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  async function loadMetrics() {
    const res = await fetch("/api/ads-intelligence");
    const json = await res.json();
    setMetrics(json.metrics || []);
  }

  useEffect(() => {
    loadMetrics();
  }, []);

  async function runLiveScrape() {
    setScraping(true);
    setBanner(null);
    try {
      const res = await fetch("/api/ads-intelligence", { method: "POST" });
      const json = await res.json();
      setMetrics(json.metrics || []);
      setBanner(
        `Live Q-Commerce pincode & price scrape complete. Flagged ${json.flaggedCount} low-stock active ad campaigns for HITL review.`
      );
    } finally {
      setScraping(false);
    }
  }

  return (
    <AppShell
      title="ThreeArrow Ads & Q-Commerce Intelligence"
      subtitle="Live dark-store availability, OOS ad-spend protection, competitor pricing & share of search"
      actions={
        <button
          onClick={runLiveScrape}
          disabled={scraping}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-xs transition"
        >
          {scraping ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Radar className="h-4 w-4" />
          )}
          Run Live Q-Commerce Scrape
        </button>
      }
    >
      <div className="space-y-6">
        {banner && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
            {banner}
          </div>
        )}

        <div className="rounded-xl border border-slate-800 bg-[#0b1120] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900/90 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3.5">SKU & Product</th>
                  <th className="px-5 py-3.5">Channel / Region</th>
                  <th className="px-5 py-3.5">Dark-Store Stock</th>
                  <th className="px-5 py-3.5">Daily Ad Spend & ROAS</th>
                  <th className="px-5 py-3.5">Ad Guard Status</th>
                  <th className="px-5 py-3.5">Price vs Competitor</th>
                  <th className="px-5 py-3.5">Search Rank</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {metrics.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-900/50 transition">
                    <td className="px-5 py-4">
                      <div className="font-mono text-xs font-semibold text-white">{m.skuCode}</div>
                      <div className="text-xs text-slate-400">{m.productName}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-slate-200 font-medium">{m.channel}</div>
                      <div className="text-xs text-slate-500">
                        {m.region} · {formatRelativeTime(m.lastScrapedAt)}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              m.availabilityPct < 25
                                ? "bg-rose-500"
                                : m.availabilityPct < 50
                                ? "bg-amber-400"
                                : "bg-emerald-400"
                            }`}
                            style={{ width: `${m.availabilityPct}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-200">
                          {m.availabilityPct}%
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{m.stockStatus}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-medium text-slate-200">
                        {formatINR(m.dailyAdSpend)}/day
                      </div>
                      <div className="text-xs text-slate-400">{m.roas.toFixed(1)}x ROAS</div>
                    </td>
                    <td className="px-5 py-4">
                      {m.adStatus === "PAUSED_OOS" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                          <PauseCircle className="h-3.5 w-3.5 text-amber-400" />
                          PAUSED (OOS GUARD)
                        </span>
                      ) : m.availabilityPct < 35 ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                          <ShieldAlert className="h-3.5 w-3.5" />
                          BURNING ON OOS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          ACTIVE & HEALTHY
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <div className="text-slate-200 font-medium">{formatINR(m.brandPrice)}</div>
                      <div className="text-slate-500">
                        {m.competitorName}: {formatINR(m.competitorPrice)}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-mono text-xs font-semibold text-white">
                        #{m.searchRank}
                      </span>
                      <div className="text-[11px] text-slate-500">
                        {m.buyBoxWon ? "Buy Box Won" : "Lost Buy Box"}
                      </div>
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
