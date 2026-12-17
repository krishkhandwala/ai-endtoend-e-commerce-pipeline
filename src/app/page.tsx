"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Terminal,
  MessageSquare,
  Layers,
  Zap,
  ArrowUpRight,
} from "lucide-react";

const scenarios = [
  {
    id: "oos",
    label: "Blinkit OOS Ad Guard",
    tag: "Q-Commerce",
    saved: "₹18,500 / day protected",
    steps: [
      "Scraped 150 Bengaluru dark-store pincodes for TA-PROT-CHOC-1KG",
      "Detected 18% stock availability (down from 84% 2h ago)",
      "Cross-checked Blinkit Ads API: campaign burning ₹18,500/day at 1.2x ROAS",
      "Paused execution → Sent 1-click WhatsApp approval to Growth Lead",
    ],
    whatsappTitle: "ThreeArrow OOS Guard",
    whatsappBody:
      "Whey Isolate 1kg is 82% OOS in Bengaluru Blinkit pods while spending ₹18,500/day. Pause Sponsored Ads until replenishment PO #BL-9082 lands?",
    cta: "Approve Ad Pause",
  },
  {
    id: "o2c",
    label: "3-Way PO Reconciliation",
    tag: "Order-to-Cash",
    saved: "₹59,500 short-supply recovered",
    steps: [
      "Ingested Blinkit GRN PDF & Tally Prime dispatched invoice for PO #BL-9082",
      "Matched 1,200 invoiced units vs 1,030 GRN units → 170 units missing",
      "Attached signed POD & calculated ₹59,500 short-supply claim packet",
      "Paused execution → Queued dispute filing for Finance Lead sign-off",
    ],
    whatsappTitle: "ThreeArrow Finance Ops",
    whatsappBody:
      "Short-supply gap of ₹59,500 detected on Blinkit PO #BL-9082 (170 units). POD verified. File dispute claim on Blinkit Partner Portal?",
    cta: "Approve ₹59,500 Claim",
  },
  {
    id: "ndr",
    label: "Courier NDR Rescue",
    tag: "RTO Prevention",
    saved: "62% RTO reduction",
    steps: [
      "Pulled 18 failed COD deliveries (NDR) from Unicommerce webhook",
      "Filtered 6 fake courier attempts via GPS & timestamp anomaly check",
      "Drafted localized WhatsApp address re-confirmation for 18 buyers",
      "Paused execution → Awaiting Ops Manager confirmation before send",
    ],
    whatsappTitle: "ThreeArrow Logistics",
    whatsappBody:
      "18 high-risk COD orders flagged as 'Customer Unreachable' today. Dispatch automated WhatsApp slot re-confirmation?",
    cta: "Approve Outreach",
  },
];

const integrations = [
  "Tally Prime",
  "SAP Business One",
  "Shopify Plus",
  "Unicommerce",
  "Blinkit",
  "Zepto",
  "Swiggy Instamart",
  "Amazon Seller Central",
  "WhatsApp Business",
  "Google Sheets",
];

export default function LandingPage() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = scenarios[activeIdx];

  return (
    <div className="min-h-screen bg-[#f6f5f0] text-[#111315]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#e6e4dc] bg-[#f6f5f0]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-[#111315] text-white flex items-center justify-center font-bold text-xs tracking-tighter">
              3A.
            </div>
            <span className="font-semibold tracking-tight text-[#111315]">ThreeArrow</span>
            <span className="hidden sm:inline-block text-[11px] font-mono px-2 py-0.5 rounded-full bg-white border border-[#e6e4dc] text-[#5a5f66]">
              Agentic Commerce OS
            </span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/order-to-cash" className="hidden md:block text-sm text-[#5a5f66] hover:text-[#111315]">
              Order-to-Cash
            </Link>
            <Link href="/ads-intelligence" className="hidden md:block text-sm text-[#5a5f66] hover:text-[#111315]">
              Ads Guard
            </Link>
            <Link href="/approvals" className="hidden md:block text-sm text-[#5a5f66] hover:text-[#111315]">
              HITL Governance
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#111315] hover:bg-[#262a2e] text-white text-sm font-medium transition"
            >
              Launch Workspace <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Split */}
      <section className="relative bg-dot-grid border-b border-[#e6e4dc]">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#e6e4dc] text-xs font-medium text-[#111315] shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              Built for D2C & Q-Commerce Teams · India, GCC & SEA
            </div>

            <h1 className="text-4xl sm:text-6xl font-semibold tracking-[-0.03em] text-[#111315] leading-[1.05]">
              Autonomous ops for commerce.{" "}
              <span className="text-[#6e737b]">Controlled by humans.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#4b5057] leading-relaxed max-w-xl">
              ThreeArrow deploys AI agents directly on top of your existing ERP, OMS, and
              Quick-Commerce portals. Reconcile POs, stop OOS ad waste, and approve every rupee
              moved via WhatsApp or the Command Center.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#111315] hover:bg-[#262a2e] text-white text-sm font-medium shadow-sm transition"
              >
                Open Command Center <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/copilot"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-[#faf9f6] border border-[#d4d1c7] text-[#111315] text-sm font-medium transition"
              >
                Query Live Copilot <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="pt-4 grid grid-cols-3 gap-4 border-t border-[#e6e4dc]">
              <div>
                <div className="text-xl font-semibold font-mono text-[#111315]">₹33.5L+</div>
                <div className="text-xs text-[#5a5f66]">Leakage recovered</div>
              </div>
              <div>
                <div className="text-xl font-semibold font-mono text-[#111315]">100%</div>
                <div className="text-xs text-[#5a5f66]">HITL financial control</div>
              </div>
              <div>
                <div className="text-xl font-semibold font-mono text-[#111315]">0</div>
                <div className="text-xs text-[#5a5f66]">ERP migrations needed</div>
              </div>
            </div>
          </div>

          {/* Interactive Live Agent Trace Card */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-white border border-[#e6e4dc] shadow-xl shadow-black/5 overflow-hidden">
              {/* Scenario Tabs */}
              <div className="flex items-center gap-1 p-2 bg-[#f6f5f0] border-b border-[#e6e4dc] overflow-x-auto">
                {scenarios.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => setActiveIdx(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                      activeIdx === idx
                        ? "bg-white text-[#111315] shadow-2xs border border-[#e6e4dc]"
                        : "text-[#5a5f66] hover:text-[#111315]"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#5a5f66]">
                    <Terminal className="h-3.5 w-3.5 text-[#111315]" />
                    <span>AGENT EXECUTION TRACE</span>
                  </div>
                  <span className="text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    {current.saved}
                  </span>
                </div>

                {/* Steps */}
                <div className="space-y-2.5">
                  {current.steps.map((step, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 text-xs text-[#2b2f36] bg-[#faf9f6] border border-[#eceae2] rounded-lg px-3 py-2.5"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </div>
                  ))}
                </div>

                {/* WhatsApp HITL Preview */}
                <div className="rounded-xl bg-[#efeae2] border border-[#dcd6c8] p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#075e54]">
                      <MessageSquare className="h-3.5 w-3.5" />
                      WhatsApp Business · HITL Approval
                    </span>
                    <span className="text-[10px] font-mono text-[#5a5f66]">Just now</span>
                  </div>
                  <div className="rounded-lg bg-white p-3 shadow-2xs space-y-2">
                    <div className="text-xs font-semibold text-[#111315]">
                      {current.whatsappTitle}
                    </div>
                    <p className="text-xs text-[#4b5057] leading-relaxed">
                      {current.whatsappBody}
                    </p>
                    <div className="pt-2 flex items-center gap-2 border-t border-[#eceae2]">
                      <Link
                        href="/approvals"
                        className="flex-1 text-center py-1.5 rounded-md bg-[#075e54] hover:bg-[#064e46] text-white text-xs font-medium transition"
                      >
                        ✓ {current.cta}
                      </Link>
                      <Link
                        href="/approvals"
                        className="px-3 py-1.5 rounded-md bg-[#f6f5f0] text-[#5a5f66] text-xs font-medium"
                      >
                        Inspect
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Strip */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-white border border-[#e6e4dc] p-6">
            <Layers className="h-5 w-5 text-[#111315]" />
            <h3 className="mt-4 text-base font-semibold text-[#111315]">
              1. Runs on your existing stack
            </h3>
            <p className="mt-2 text-sm text-[#5a5f66] leading-relaxed">
              No rip-and-replace. Plug directly into Tally, SAP, Shopify, Unicommerce, Blinkit,
              Zepto, and Amazon with least-privilege scopes.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#e6e4dc] p-6">
            <Zap className="h-5 w-5 text-[#111315]" />
            <h3 className="mt-4 text-base font-semibold text-[#111315]">
              2. Codified SOP Agents
            </h3>
            <p className="mt-2 text-sm text-[#5a5f66] leading-relaxed">
              Every repetitive operational job—PO parsing, 3-way GRN matching, pincode stock
              scraping—is codified into an auditable step-by-step SOP.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#e6e4dc] p-6">
            <ShieldCheck className="h-5 w-5 text-[#111315]" />
            <h3 className="mt-4 text-base font-semibold text-[#111315]">
              3. Built for Control (HITL)
            </h3>
            <p className="mt-2 text-sm text-[#5a5f66] leading-relaxed">
              Anything moving money or messaging a customer pauses for a human&apos;s explicit
              confirmation, backed by an immutable audit ledger.
            </p>
          </div>
        </div>

        {/* Stack Marquee */}
        <div className="mt-12 pt-8 border-t border-[#e6e4dc] flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono uppercase tracking-wider text-[#6e737b] mr-3">
            Native Connectors:
          </span>
          {integrations.map((name) => (
            <span
              key={name}
              className="text-xs font-medium px-3 py-1 rounded-full bg-white border border-[#e6e4dc] text-[#2b2f36]"
            >
              {name}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
