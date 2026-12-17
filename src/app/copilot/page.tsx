"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Sparkles, Send, Loader2 } from "lucide-react";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const quickPrompts = [
  "Give me today's Morning Ops Brief",
  "Which OOS SKUs are burning ad spend right now?",
  "Summarize all PO discrepancies and claims",
  "What HITL approvals are pending?",
];

export default function CopilotPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm your **ThreeArrow AI Operations Copilot**. I'm connected directly to your live Order-to-Cash POs, Q-Commerce dark-store stock telemetry, and HITL Approval Queue. What would you like to inspect?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const json = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: json.reply || "Unable to fetch response." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell
      title="AI Operations Copilot"
      subtitle="Query live POs, Q-Commerce stock, ad spend, and pending approvals in natural language"
    >
      <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-11rem)] rounded-2xl border border-slate-800 bg-[#0b1120] overflow-hidden">
        {/* Quick Prompts */}
        <div className="p-3 border-b border-slate-800 bg-slate-900/60 flex flex-wrap gap-2">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => sendMessage(prompt)}
              className="text-xs px-3 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                  msg.role === "user"
                    ? "bg-emerald-500 text-slate-950 font-medium"
                    : "bg-slate-900 border border-slate-800 text-slate-200"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 mb-1">
                    <Sparkles className="h-3.5 w-3.5" /> ThreeArrow Copilot
                  </div>
                )}
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
              Querying live commerce telemetry...
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-4 border-t border-slate-800 bg-slate-900/80 flex items-center gap-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about OOS ad spend, Blinkit PO discrepancies, or pending approvals..."
            className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition"
          >
            <Send className="h-4 w-4" />
            Send
          </button>
        </form>
      </div>
    </AppShell>
  );
}
