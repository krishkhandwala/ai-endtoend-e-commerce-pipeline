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
      title="Q-Commerce Ads Guard"
      subtitle="Live dark-store availability, OOS ad-spend protection, competitor pricing & share of search"
      actions={
        <div className="flex items-center gap-2">
          <a
            href="/api/export?type=ad-pause"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-[#faf9f6] text-[#111315] border border-[#e6e4dc] font-medium text-xs transition"
          >
            Export Pause-List CSV
          </a>
          <button
            onClick={runLiveScrape}
            disabled={scraping}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#111315] hover:bg-[#262a2e] disabled:opacity-50 text-white font-medium text-xs transition"
          >
            {scraping ? <Loader2 className="h-4 w-4 animate-spin" /> : <Radar className="h-4 w-4" />}
            Run Live Q-Commerce Scrape
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {banner && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
            {banner}
          </div>
        )}

        <div className="rounded-2xl border border-[#e6e4dc] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#faf9f6] text-[11px] font-mono uppercase tracking-wider text-[#6e737b] border-b border-[#e6e4dc]">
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
              <tbody className="divide-y divide-[#eceae2]">
                {metrics.map((m) => (
                  <tr key={m.id} className="hover:bg-[#faf9f6] transition">
                    <td className="px-5 py-4">
                      <div className="font-mono text-xs font-semibold text-[#111315]">{m.skuCode}</div>
                      <div className="text-xs text-[#6e737b]">{m.productName}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-[#111315] font-medium">{m.channel}</div>
                      <div className="text-xs text-[#6e737b]">
                        {m.region} · {formatRelativeTime(m.lastScrapedAt)}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 rounded-full bg-[#eceae2] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              m.availabilityPct < 25
                                ? "bg-rose-600"
                                : m.availabilityPct < 50
                                ? "bg-amber-500"
                                : "bg-emerald-600"
                            }`}
                            style={{ width: `${m.availabilityPct}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono font-semibold text-[#111315]">
                          {m.availabilityPct}%
                        </span>
                      </div>
                      <div className="text-[11px] text-[#6e737b] mt-0.5">{m.stockStatus}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-mono font-medium text-[#111315]">
                        {formatINR(m.dailyAdSpend)}/day
                      </div>
                      <div className="text-xs text-[#6e737b]">{m.roas.toFixed(1)}x ROAS</div>
                    </td>
                    <td className="px-5 py-4">
                      {m.adStatus === "PAUSED_OOS" ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                          <PauseCircle className="h-3.5 w-3.5 text-amber-600" />
                          PAUSED (OOS GUARD)
                        </span>
                      ) : m.availabilityPct < 35 ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                          <ShieldAlert className="h-3.5 w-3.5" />
                          BURNING ON OOS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          ACTIVE & HEALTHY
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <div className="text-[#111315] font-mono font-medium">
                        {formatINR(m.brandPrice)}
                      </div>
                      <div className="text-[#6e737b]">
                        {m.competitorName}: {formatINR(m.competitorPrice)}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-mono text-xs font-semibold text-[#111315]">
                        #{m.searchRank}
                      </span>
                      <div className="text-[11px] text-[#6e737b]">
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
