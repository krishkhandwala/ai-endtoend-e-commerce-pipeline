"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileSpreadsheet,
  TrendingUp,
  Bot,
  ShieldCheck,
  Plug,
  ScrollText,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Operations Hub", icon: LayoutDashboard },
  { href: "/order-to-cash", label: "Order-to-Cash", icon: FileSpreadsheet },
  { href: "/ads-intelligence", label: "ThreeArrow Ads", icon: TrendingUp },
  { href: "/agents", label: "AI Agents & SOPs", icon: Bot },
  { href: "/approvals", label: "HITL Approvals", icon: ShieldCheck },
  { href: "/integrations", label: "Stack Connectors", icon: Plug },
  { href: "/audit-log", label: "Audit Trail", icon: ScrollText },
  { href: "/copilot", label: "Ops Copilot", icon: Sparkles },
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

  return (
    <div className="min-h-screen flex bg-[#070b14] text-slate-100">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 border-r border-slate-800/80 bg-[#0b1120] flex flex-col">
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/20">
              3A
            </div>
            <div>
              <div className="font-semibold tracking-tight text-white text-sm leading-none">
                ThreeArrow
              </div>
              <div className="text-[10px] uppercase tracking-wider text-emerald-400 mt-0.5">
                Agentic Commerce
              </div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/80">
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Pipeline Active (India / GCC)
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Human-in-the-loop governance enforced on all financial & customer actions.
            </p>
            <Link
              href="/"
              className="mt-2.5 inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-white"
            >
              View Public Platform <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-8 border-b border-slate-800/80 bg-[#070b14]/90 backdrop-blur flex items-center justify-between sticky top-0 z-20">
          <div>
            <h1 className="text-lg font-semibold text-white tracking-tight">{title}</h1>
            {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-3">{actions}</div>}
        </header>
        <main className="flex-1 p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
