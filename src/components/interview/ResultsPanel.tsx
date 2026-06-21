"use client";

import { motion } from "framer-motion";

export default function ResultsPanel({
  results,
  onRestart,
}: {
  results: { ratings: Record<string, number>; conclusion: string };
  onRestart: () => void;
}) {
  const entries = Object.entries(results.ratings);
  const avg =
    entries.reduce((sum, [, v]) => sum + v, 0) / Math.max(1, entries.length);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10.5px] uppercase tracking-wider text-slate">
          interview results
        </span>
        <span className="font-display text-2xl font-semibold text-amber">
          {avg.toFixed(1)}
          <span className="text-sm text-slate font-mono">/10</span>
        </span>
      </div>

      <div className="space-y-4">
        {entries.map(([label, value], i) => (
          <div key={label}>
            <div className="flex justify-between mb-1.5">
              <span className="text-xs text-paper-dim">{label}</span>
              <span className="font-mono text-xs text-slate">{value}/10</span>
            </div>
            <div className="h-2 rounded-full bg-line overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(value / 10) * 100}%` }}
                transition={{ duration: 0.7, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-amber-dim to-amber"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-[10px] border border-line bg-ink-raised/40 p-4">
        <div className="font-mono text-[10px] uppercase tracking-wider text-slate mb-1.5">
          conclusion
        </div>
        <p className="text-sm text-paper-dim leading-relaxed">
          {results.conclusion}
        </p>
      </div>

      <button
        onClick={onRestart}
        className="w-full font-mono text-xs uppercase tracking-wider px-4 py-3 rounded-[8px] border border-line text-paper hover:border-amber/40 transition-colors"
      >
        Run another interview
      </button>
    </div>
  );
}
