"use client";

import { useEffect, useState } from "react";
import { useBackendStatus, StatusDot } from "./BackendStatus";

const LINKS = [
  { href: "#pipeline", label: "Pipeline" },
  { href: "#console", label: "Console" },
  { href: "#interview", label: "Interview" },
  { href: "#stack", label: "Stack" },
];

export default function Navbar() {
  const status = useBackendStatus();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-ink/85 backdrop-blur-md border-b border-line"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 h-16 flex items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5 group">
          <span className="relative grid h-7 w-7 place-items-center rounded-[6px] border border-line bg-ink-raised">
            <span className="h-2 w-2 rounded-full bg-amber group-hover:scale-125 transition-transform" />
          </span>
          <span className="font-display text-[15px] font-semibold tracking-tight">
            Mentrax<span className="text-amber">.</span>ai
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-7">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="font-mono text-[12px] uppercase tracking-wider text-slate hover:text-paper transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden sm:block">
            <StatusDot state={status} />
          </div>
          <a
            href="#console"
            className="font-mono text-[12px] uppercase tracking-wider px-3.5 py-2 rounded-[6px] border border-amber/40 text-amber hover:bg-amber hover:text-ink transition-colors"
          >
            Launch console
          </a>
        </div>
      </div>
    </header>
  );
}
