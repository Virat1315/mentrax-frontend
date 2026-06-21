"use client";

import { useEffect, useRef, useState } from "react";
import { wsUrl, API_URL } from "@/lib/api";

type StreamEvent = {
  topic?: string;
  timestamp?: string;
  video_path?: string;
  audio_path?: string;
  [key: string]: unknown;
};

export default function ConsoleStreamTab() {
  const [events, setEvents] = useState<StreamEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  function connect() {
    if (!API_URL) return;
    setAttempted(true);
    try {
      const ws = new WebSocket(wsUrl());
      wsRef.current = ws;
      ws.onopen = () => setConnected(true);
      ws.onclose = () => setConnected(false);
      ws.onerror = () => setConnected(false);
      ws.onmessage = (ev) => {
        try {
          const data = JSON.parse(ev.data);
          setEvents((prev) => [data, ...prev].slice(0, 12));
        } catch {
          /* ignore malformed frame */
        }
      };
    } catch {
      setConnected(false);
    }
  }

  useEffect(() => {
    return () => wsRef.current?.close();
  }, []);

  return (
    <div className="grid lg:grid-cols-[1fr_1.2fr] gap-8">
      <div className="space-y-5">
        <p className="text-sm text-paper-dim leading-relaxed">
          Every finished clip is pushed onto a Redis stream named{" "}
          <code className="font-mono text-wire/80">workflow_&#123;user_id&#125;</code>{" "}
          the moment the Celery worker writes it. This panel opens the same
          raw WebSocket your browser would, and renders whatever lands on it
          — live, with no polling.
        </p>

        {!connected && (
          <button
            onClick={connect}
            disabled={!API_URL}
            className="font-mono text-xs uppercase tracking-wider px-4 py-2.5 rounded-[8px] bg-amber text-ink disabled:opacity-40 hover:brightness-110 transition-all"
          >
            Connect to /ws/
          </button>
        )}
        {connected && (
          <div className="flex items-center gap-2 font-mono text-xs text-wire">
            <span className="h-1.5 w-1.5 rounded-full bg-wire pulse-dot" />
            Listening on {wsUrl()}
          </div>
        )}

        {!API_URL && (
          <p className="text-xs text-slate font-mono">
            Demo mode — connect a backend to open a real socket.
          </p>
        )}
        {API_URL && attempted && !connected && (
          <p className="text-xs text-slate font-mono">
            Trigger a chapter render from the Course intake tab — events
            will appear here as Celery finishes each topic.
          </p>
        )}
      </div>

      <div className="rounded-[10px] border border-line bg-ink p-4 h-[420px] overflow-y-auto">
        {events.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center px-6">
            <p className="font-mono text-xs text-slate leading-relaxed">
              No frames yet.
              <br />
              Waiting for{" "}
              <span className="text-wire/70">workflow_&#123;user_id&#125;</span>{" "}
              to emit something.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {events.map((ev, i) => (
              <div
                key={i}
                className="rounded-[8px] border border-line bg-ink-raised/50 px-3.5 py-2.5"
              >
                <div className="flex justify-between items-baseline mb-1">
                  <span className="font-mono text-xs text-amber">
                    {ev.topic || "untitled clip"}
                  </span>
                  <span className="font-mono text-[10px] text-slate">
                    {ev.timestamp || ""}
                  </span>
                </div>
                <span className="font-mono text-[10.5px] text-slate">
                  {ev.video_path ? "video frame received" : ev.audio_path ? "audio frame received" : "event received"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
