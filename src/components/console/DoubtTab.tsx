"use client";

import { useState, useRef, useEffect } from "react";
import { askDoubt, ApiError } from "@/lib/api";

type Msg = { role: "user" | "ai"; text: string };

const SUGGESTED = [
  "Why does torque depend on the perpendicular distance?",
  "Explain this like I'm seeing it for the first time.",
  "Give me one real-world example.",
];

export default function ConsoleDoubtTab() {
  const [chapter] = useState("Rotational Dynamics");
  const [book] = useState("Engineering Mechanics");
  const [context] = useState(
    "Topic: torque and moment of inertia for rigid bodies rotating about a fixed axis."
  );
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "ai",
      text: "I'm wired to the chapter you're studying — ask me anything about it, in your own words.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function send(question: string) {
    if (!question.trim() || loading) return;
    setError(null);
    setMessages((m) => [...m, { role: "user", text: question }]);
    setInput("");
    setLoading(true);
    try {
      const res = await askDoubt({ question, context, chapter, book });
      setMessages((m) => [...m, { role: "ai", text: res.answer ?? res.text ?? "…" }]);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not reach the doubt endpoint.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-[1fr_1.3fr] gap-8">
      <div className="space-y-5">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-wider text-slate mb-2">
            chapter context
          </div>
          <div className="rounded-[10px] border border-line bg-ink-raised/50 p-4 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate font-mono">book</span>
              <span className="text-paper-dim">{book}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate font-mono">chapter</span>
              <span className="text-paper-dim">{chapter}</span>
            </div>
            <p className="text-[11.5px] text-slate leading-relaxed pt-1 border-t border-line">
              {context}
            </p>
          </div>
        </div>

        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-wider text-slate mb-2">
            try asking
          </div>
          <div className="flex flex-col gap-2">
            {SUGGESTED.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                disabled={loading}
                className="text-left text-xs font-mono text-paper-dim border border-line rounded-[6px] px-3 py-2 hover:border-amber/40 hover:text-paper transition-colors disabled:opacity-40"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <p className="text-[11px] text-slate leading-relaxed font-mono">
          Calls <span className="text-wire/80">POST /doubt</span> with chapter
          context + last six turns of history — same contract the in-app
          chapter chat uses.
        </p>
      </div>

      <div className="rounded-[10px] border border-line bg-ink flex flex-col h-[420px]">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-[10px] px-3.5 py-2.5 text-[13px] leading-relaxed ${
                  m.role === "user"
                    ? "bg-amber/15 text-paper border border-amber/30"
                    : "bg-ink-raised text-paper-dim border border-line"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-ink-raised border border-line rounded-[10px] px-3.5 py-2.5 flex gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-slate pulse-dot" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate pulse-dot" style={{ animationDelay: "0.15s" }} />
                <span className="h-1.5 w-1.5 rounded-full bg-slate pulse-dot" style={{ animationDelay: "0.3s" }} />
              </div>
            </div>
          )}
          {error && (
            <div className="text-xs text-danger font-mono border border-danger/30 bg-danger/10 rounded-[8px] px-3 py-2">
              {error}
            </div>
          )}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-center gap-2 border-t border-line p-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a doubt about this chapter…"
            className="flex-1 bg-ink-raised border border-line rounded-[8px] px-3 py-2.5 text-sm text-paper placeholder:text-slate font-mono"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="font-mono text-xs uppercase tracking-wider px-4 py-2.5 rounded-[8px] bg-amber text-ink disabled:opacity-40 hover:brightness-110 transition-all"
          >
            Ask
          </button>
        </form>
      </div>
    </div>
  );
}
