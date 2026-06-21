"use client";

import { useEffect, useState } from "react";

const STAGES = [
  { id: "pdf", label: "PDF chapter", sub: "PyMuPDF · TOC extract", icon: "doc" },
  { id: "plan", label: "Lecture plan", sub: "Gemini 2.0 Flash", icon: "spark" },
  { id: "manim", label: "Scene render", sub: "Manim · matplotlib", icon: "shape" },
  { id: "tts", label: "Narration", sub: "gTTS · audio chunks", icon: "wave" },
  { id: "stream", label: "Live stream", sub: "Redis XADD → WS", icon: "bolt" },
];

function Icon({ kind, active }: { kind: string; active: boolean }) {
  const stroke = active ? "var(--amber)" : "var(--slate)";
  const common = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke,
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (kind) {
    case "doc":
      return (
        <svg {...common}>
          <path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
          <path d="M14 3v4h4" />
          <path d="M9 13h6M9 16.5h6" />
        </svg>
      );
    case "spark":
      return (
        <svg {...common}>
          <path d="M12 3v4M12 17v4M4.2 6.2l2.8 2.8M17 15l2.8 2.8M3 12h4M17 12h4M4.2 17.8 7 15M17 9l2.8-2.8" />
          <circle cx="12" cy="12" r="2.4" />
        </svg>
      );
    case "shape":
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="3.2" />
          <rect x="13" y="13" width="7" height="7" rx="1.2" />
          <path d="M10.3 9.8 14.5 14" />
        </svg>
      );
    case "wave":
      return (
        <svg {...common}>
          <path d="M3 12h2l2-7 3 14 3-11 2 4h2" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...common}>
          <path d="M13 3 5 13h5l-1 8 8-10h-5l1-8Z" />
        </svg>
      );
    default:
      return null;
  }
}

export default function PipelineHero() {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setActiveIdx((i) => (i + 1) % STAGES.length);
    }, 1800);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="rounded-[14px] border border-line bg-ink-soft/70 p-5 sm:p-7">
      <div className="flex items-center justify-between mb-6">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate">
          render pipeline · one chapter
        </span>
        <span className="font-mono text-[11px] text-slate">
          stage {activeIdx + 1} / {STAGES.length}
        </span>
      </div>

      <div className="flex items-stretch gap-0 overflow-x-auto pb-2 sm:overflow-visible">
        {STAGES.map((stage, i) => {
          const active = i === activeIdx;
          const passed = i < activeIdx;
          return (
            <div key={stage.id} className="flex items-center flex-1 min-w-[150px]">
              <div
                className={`flex-1 rounded-[10px] border px-4 py-3.5 transition-all duration-500 ${
                  active
                    ? "border-amber/50 bg-amber/[0.07]"
                    : passed
                    ? "border-wire/30 bg-wire/[0.04]"
                    : "border-line bg-ink-raised/40"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Icon kind={stage.icon} active={active} />
                  <span
                    className={`font-mono text-[10px] uppercase tracking-wider ${
                      active ? "text-amber" : passed ? "text-wire" : "text-slate"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="font-display text-[13px] font-medium text-paper leading-tight">
                  {stage.label}
                </div>
                <div className="font-mono text-[10px] text-slate mt-1 leading-tight">
                  {stage.sub}
                </div>
              </div>

              {i < STAGES.length - 1 && (
                <svg
                  width="28"
                  height="20"
                  viewBox="0 0 28 20"
                  className="hidden sm:block flex-shrink-0"
                >
                  <line
                    x1="2"
                    y1="10"
                    x2="26"
                    y2="10"
                    stroke={passed || active ? "var(--amber)" : "var(--line)"}
                    strokeWidth="1.5"
                    className={active ? "flow-line" : ""}
                  />
                  <path
                    d="M20 5 L26 10 L20 15"
                    stroke={passed || active ? "var(--amber)" : "var(--line)"}
                    strokeWidth="1.5"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex items-center gap-2 font-mono text-[11px] text-slate">
        <span className="h-1.5 w-1.5 rounded-full bg-amber pulse-dot" />
        Streaming via{" "}
        <code className="text-paper-dim">workflow_&#123;user_id&#125;</code>{" "}
        — each finished clip lands over the WebSocket the moment Celery
        completes it.
      </div>
    </div>
  );
}
