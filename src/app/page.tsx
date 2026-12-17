import Link from "next/link";
import {
  ArrowRight,
  Bot,
  FileSpreadsheet,
  TrendingUp,
  ShieldCheck,
  Plug,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

const pillars = [
  {
    icon: FileSpreadsheet,
    title: "Order-to-Cash Automation",
    desc: "Ingest POs from Blinkit, Zepto, Instamart, Amazon & Flipkart. Run automated 3-way matching (PO → GRN → Invoice → Payout) and file short-supply claims.",
    href: "/order-to-cash",
  },
  {
    icon: TrendingUp,
    title: "ThreeArrow Ads & Q-Commerce Guard",
    desc: "Track live dark-store pincode availability, competitor pricing, and share of search. Automatically pause ad spend the moment SKUs go out of stock.",
    href: "/ads-intelligence",
  },
  {
    icon: Bot,
    title: "Autonomous AI Agents & SOPs",
    desc: "Codify repetitive backend jobs into auditable step-by-step SOPs—PO parsing, reconciliation, competitor scraping, and courier NDR/RTO prevention.",
    href: "/agents",
  },
  {
    icon: ShieldCheck,
    title: "Built for Control (Human-in-the-Loop)",
    desc: "Nothing that moves money or contacts a customer runs blindly. Every high-impact action pauses for explicit human confirmation with a full audit trail.",
    href: "/approvals",
  },
];

const stack = [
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
  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100">
      {/* Top Nav */}
      <header className="border-b border-slate-800/80 bg-[#070b14]/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-slate-950 font-black text-sm">
              3A
            </div>
            <span className="font-semibold text-white tracking-tight">ThreeArrow</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Agentic Commerce OS
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/agents" className="text-sm text-slate-300 hover:text-white">
              AI Agents
            </Link>
            <Link href="/approvals" className="text-sm text-slate-300 hover:text-white">
              HITL Governance
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition"
            >
              Open Operations Hub <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-16">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-emerald-400 mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            Built for D2C Brands, Distributors & Q-Commerce Teams across India, GCC & SEA
          </div>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.08]">
            AI Agents that run your{" "}
            <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              E-Commerce Operations
            </span>{" "}
            end-to-end.
          </h1>
          <p className="mt-6 text-lg text-slate-400 leading-relaxed">
            Plug autonomous AI agents directly into your existing ERP, OMS, and Quick-Commerce
            portals. Automate Order-to-Cash reconciliation, stop wasting ad spend on out-of-stock
            SKUs, and keep 100% human-in-the-loop control.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm shadow-lg shadow-emerald-500/20 transition"
            >
              Launch Live Workspace <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/copilot"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 font-medium text-sm transition"
            >
              Ask AI Ops Copilot <Sparkles className="h-4 w-4 text-emerald-400" />
            </Link>
          </div>
        </div>

        {/* Live Architecture Strip */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0b1120] p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              01 · Existing Stack Ingestion
            </div>
            <p className="mt-2 text-sm text-slate-300">
              Zero rip-and-replace. Agents connect to Tally, SAP, Shopify, Unicommerce, Blinkit,
              Zepto, and Amazon with least-privilege scopes.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-[#0b1120] p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              02 · Codified SOP Agents
            </div>
            <p className="mt-2 text-sm text-slate-300">
              Parse POs, run 3-way GRN matching, scrape live pincode stock & competitor prices, and
              draft dispute claims automatically.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-[#0b1120] p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              03 · Human-in-the-Loop Execution
            </div>
            <p className="mt-2 text-sm text-slate-300">
              Every financial or customer-facing action pauses for 1-click approval in the workspace
              or WhatsApp, backed by an immutable audit log.
            </p>
          </div>
        </div>
      </section>

      {/* Core Modules */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <h2 className="text-2xl font-bold text-white tracking-tight">
          Complete End-to-End Platform Modules
        </h2>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <Link
                key={p.title}
                href={p.href}
                className="group rounded-2xl border border-slate-800 bg-[#0b1120] hover:border-emerald-500/40 p-6 transition"
              >
                <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-white group-hover:text-emerald-300 transition flex items-center gap-2">
                  {p.title}
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition" />
                </h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{p.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Existing Stack Strip */}
      <section className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-800/80">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
          <Plug className="h-4 w-4 text-emerald-400" />
          Runs natively on your existing commerce stack
        </div>
        <div className="flex flex-wrap gap-2.5">
          {stack.map((name) => (
            <span
              key={name}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-medium text-slate-300"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              {name}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
