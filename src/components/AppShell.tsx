"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutGrid,
  FileSpreadsheet,
  Activity,
  Bot,
  ShieldCheck,
  Plug,
  ScrollText,
  Sparkles,
  Search,
  Command,
  ArrowUpRight,
  X,
  BarChart3,
  Package,
  Truck,
  Webhook,
  Sliders,
  UploadCloud,
} from "lucide-react";

const navGroups = [
  {
    label: "Command",
    items: [
      { href: "/dashboard", label: "Command Center", icon: LayoutGrid },
      { href: "/import", label: "Import / Export CSV", icon: UploadCloud, badge: "Real" },
      { href: "/approvals", label: "HITL Approvals", icon: ShieldCheck, badge: "Live" },
      { href: "/copilot", label: "Ops Copilot", icon: Sparkles },
      { href: "/analytics", label: "Financial P&L", icon: BarChart3 },
    ],
  },
  {
    label: "Autonomous Pipelines",
    items: [
      { href: "/order-to-cash", label: "Order-to-Cash", icon: FileSpreadsheet },
      { href: "/ads-intelligence", label: "Q-Commerce Ads Guard", icon: Activity },
      { href: "/inventory", label: "Inventory & Replenish", icon: Package },
      { href: "/logistics", label: "Courier NDR & RTO", icon: Truck },
      { href: "/agents", label: "Agent SOP Studio", icon: Bot },
    ],
  },
  {
    label: "Governance & Infra",
    items: [
      { href: "/policies", label: "Guardrail Policies", icon: Sliders },
      { href: "/webhooks", label: "Webhook Playground", icon: Webhook },
      { href: "/integrations", label: "Stack Connectors", icon: Plug },
      { href: "/audit-log", label: "Audit Ledger", icon: ScrollText },
    ],
  },
];

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
      if (e.key === "Escape") setCmdOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const allItems = navGroups.flatMap((g) => g.items);
  const filtered = allItems.filter((i) =>
    i.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen flex bg-[#f6f5f0] text-[#111315]">
      {/* Refined Editorial Sidebar */}
      <aside className="w-64 shrink-0 border-r border-[#e6e4dc] bg-[#ffffff] flex flex-col">
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#e6e4dc]">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="h-8 w-8 rounded-lg bg-[#111315] text-white flex items-center justify-center font-bold text-xs tracking-tighter">
              CO.
            </div>
            <div>
              <div className="font-semibold tracking-tight text-[#111315] text-sm leading-none">
                COMMERCEOS
              </div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#6e737b] mt-1">
                Commerce OS · v2.4
              </div>
            </div>
          </Link>
        </div>

        {/* Command Palette Trigger */}
        <div className="px-3 pt-3">
          <button
            onClick={() => setCmdOpen(true)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[#f6f5f0] hover:bg-[#eceae2] border border-[#e6e4dc] text-xs text-[#5a5f66] transition"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              Jump to module...
            </span>
            <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white border border-[#e6e4dc] text-[10px] font-mono text-[#5a5f66]">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="px-3 mb-1.5 text-[10px] font-mono uppercase tracking-widest text-[#8a8f98]">
                {group.label}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg text-[13px] font-medium transition ${
                        active
                          ? "bg-[#111315] text-white shadow-xs"
                          : "text-[#4b5057] hover:text-[#111315] hover:bg-[#f6f5f0]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      {"badge" in item && item.badge && (
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                            active
                              ? "bg-white/15 text-white"
                              : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-[#e6e4dc]">
          <div className="rounded-xl bg-[#f6f5f0] border border-[#e6e4dc] p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-[#111315]">
              <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
              All 5 Agents Operational
            </div>
            <p className="text-[11px] text-[#5a5f66] mt-1 leading-relaxed">
              HITL Guardrails active on Blinkit, Zepto, Amazon & Tally Prime.
            </p>
            <Link
              href="/"
              className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#111315] hover:underline"
            >
              Product Overview <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-8 border-b border-[#e6e4dc] bg-[#f6f5f0]/85 backdrop-blur-md flex items-center justify-between sticky top-0 z-20">
          <div>
            <h1 className="text-[17px] font-semibold text-[#111315] tracking-tight">{title}</h1>
            {subtitle && <p className="text-xs text-[#5a5f66]">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2.5">{actions}</div>}
        </header>
        <main className="flex-1 p-8 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>

      {/* Cmd+K Modal */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-start justify-center pt-24 px-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white border border-[#e6e4dc] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[#e6e4dc]">
              <Search className="h-4 w-4 text-[#8a8f98]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search modules, agents, or workflows..."
                className="flex-1 text-sm text-[#111315] placeholder:text-[#8a8f98] focus:outline-none"
              />
              <button
                onClick={() => setCmdOpen(false)}
                className="text-[#8a8f98] hover:text-[#111315]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-2 max-h-72 overflow-y-auto">
              {filtered.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.href}
                    onClick={() => {
                      setCmdOpen(false);
                      router.push(item.href);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-[#111315] hover:bg-[#f6f5f0] transition text-left"
                  >
                    <Icon className="h-4 w-4 text-[#5a5f66]" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
