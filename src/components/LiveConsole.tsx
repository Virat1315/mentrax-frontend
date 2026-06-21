"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useBackendStatus } from "./BackendStatus";
import { API_URL } from "@/lib/api";

console.log("API_URL =", API_URL);
import ConsoleCourseTab from "./console/CourseTab";
import ConsoleDoubtTab from "./console/DoubtTab";
import ConsoleStreamTab from "./console/StreamTab";

const TABS = [
  { id: "course", label: "Course intake" },
  { id: "doubt", label: "Doubt solver" },
  { id: "stream", label: "Render stream" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function LiveConsole() {
  const [tab, setTab] = useState<TabId>("course");
  const status = useBackendStatus();

  return (
    <section id="console" className="relative py-24 sm:py-32 border-t border-line">
      <div className="absolute inset-0 grid-bg opacity-40 [mask-image:radial-gradient(ellipse_50%_40%_at_50%_50%,#000_0%,transparent_75%)]" />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-10">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber mb-3">
            Live console
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight max-w-xl">
            Talk to the real backend
          </h2>
          <p className="mt-4 max-w-lg text-sm text-paper-dim leading-relaxed">
            This panel calls the deployed FastAPI service directly from your
            browser — same endpoints a production client would use. Connect
            a backend via{" "}
            <code className="font-mono text-wire/80">NEXT_PUBLIC_API_URL</code>{" "}
            to take it out of demo mode.
          </p>
        </div>

        <div className="rounded-[16px] border border-line bg-ink-soft overflow-hidden">
          {/* Window chrome */}
          <div className="flex items-center justify-between border-b border-line px-4 sm:px-5 py-3 bg-ink-raised/60">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-wire/70" />
              <span className="ml-3 font-mono text-[11px] text-slate hidden sm:inline">
                mentrax — console
              </span>
            </div>
            <span
              className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                status === "online"
                  ? "border-wire/40 text-wire"
                  : status === "checking"
                  ? "border-amber/40 text-amber"
                  : "border-slate-soft/40 text-slate"
              }`}
            >
              {status === "online"
                ? "connected"
                : status === "checking"
                ? "connecting…"
                : status === "offline"
                ? "unreachable"
                : "demo mode"}
            </span>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-line overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`relative font-mono text-[12px] uppercase tracking-wider px-5 py-3.5 transition-colors whitespace-nowrap ${
                  tab === t.id
                    ? "text-paper"
                    : "text-slate hover:text-paper-dim"
                }`}
              >
                {t.label}
                {tab === t.id && (
                  <motion.span
                    layoutId="console-tab-underline"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-amber"
                  />
                )}
              </button>
            ))}
          </div>

          {/* Body */}
          <div className="p-5 sm:p-7 min-h-[420px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                {tab === "course" && <ConsoleCourseTab />}
                {tab === "doubt" && <ConsoleDoubtTab />}
                {tab === "stream" && <ConsoleStreamTab />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
