"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Sliders, Save, Loader2 } from "lucide-react";

type Policy = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  threshold: number;
  unit: string;
  enabled: boolean;
  requireHitl: boolean;
};

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [savingSlug, setSavingSlug] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/policies");
    const json = await res.json();
    setPolicies(json.policies || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function savePolicy(p: Policy) {
    setSavingSlug(p.slug);
    setToast(null);
    try {
      await fetch("/api/policies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: p.slug,
          threshold: Number(p.threshold),
          enabled: p.enabled,
          requireHitl: p.requireHitl,
        }),
      });
      setToast(`Saved guardrail "${p.name}" — AI Agents will use this threshold on their next run.`);
      await load();
    } finally {
      setSavingSlug(null);
    }
  }

  return (
    <AppShell
      title="HITL Guardrails & Policies"
      subtitle="Live numeric thresholds and governance rules that directly control autonomous agent decisions"
    >
      <div className="space-y-4">
        {toast && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
            {toast}
          </div>
        )}

        {policies.map((p, idx) => (
          <div
            key={p.id}
            className="rounded-2xl border border-[#e6e4dc] bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1 max-w-2xl">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-[#111315]" />
                <span className="text-sm font-semibold text-[#111315]">{p.name}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#f6f5f0] border border-[#e6e4dc] text-[#5a5f66]">
                  {p.category}
                </span>
              </div>
              <p className="text-xs text-[#5a5f66]">{p.description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={p.threshold}
                  onChange={(e) => {
                    const next = [...policies];
                    next[idx] = { ...p, threshold: Number(e.target.value) };
                    setPolicies(next);
                  }}
                  className="w-24 rounded-lg bg-[#faf9f6] border border-[#d4d1c7] px-2.5 py-1.5 text-xs font-mono text-[#111315]"
                />
                <span className="text-xs font-mono text-[#6e737b]">{p.unit}</span>
              </div>

              <label className="flex items-center gap-1.5 text-xs text-[#4b5057] cursor-pointer">
                <input
                  type="checkbox"
                  checked={p.requireHitl}
                  onChange={(e) => {
                    const next = [...policies];
                    next[idx] = { ...p, requireHitl: e.target.checked };
                    setPolicies(next);
                  }}
                />
                Require HITL
              </label>

              <button
                disabled={savingSlug === p.slug}
                onClick={() => savePolicy(p)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111315] hover:bg-[#262a2e] text-white text-xs font-medium"
              >
                {savingSlug === p.slug ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Save
              </button>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
