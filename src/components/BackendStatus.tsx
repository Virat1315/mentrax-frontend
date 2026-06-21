"use client";

import { useEffect, useState } from "react";
import { checkHealth, API_URL } from "@/lib/api";

export type ConnState = "checking" | "online" | "offline" | "unconfigured";

export function useBackendStatus() {
  const [state, setState] = useState<ConnState>(
    API_URL ? "checking" : "unconfigured"
  );

  useEffect(() => {
    if (!API_URL) return;
    let mounted = true;
    checkHealth().then((ok) => {
      if (mounted) setState(ok ? "online" : "offline");
    });
    return () => {
      mounted = false;
    };
  }, []);

  return state;
}

export function StatusDot({ state }: { state: ConnState }) {
  const color =
    state === "online"
      ? "bg-wire"
      : state === "checking"
      ? "bg-amber"
      : "bg-slate-soft";
  const label =
    state === "online"
      ? "backend live"
      : state === "checking"
      ? "checking backend"
      : state === "offline"
      ? "backend offline"
      : "demo mode";

  return (
    <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-slate">
      <span className="relative flex h-2 w-2">
        <span
          className={`absolute inline-flex h-full w-full rounded-full ${color} ${
            state === "online" ? "pulse-dot" : ""
          }`}
        />
      </span>
      {label}
    </span>
  );
}
