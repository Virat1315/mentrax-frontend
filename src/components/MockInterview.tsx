"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import InterviewRoom from "./interview/InterviewRoom";
import InterviewSetup, { InterviewConfig } from "./interview/InterviewSetup";

const TYPES = [
  "HR round",
  "DSA round",
  "System design round",
  "Project discussion",
  "Behavioural round",
  "Aptitude round",
];

export default function MockInterview() {
  const [config, setConfig] = useState<InterviewConfig | null>(null);

  return (
    <section id="interview" className="relative py-24 sm:py-32 border-t border-line">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-12 lg:gap-16 items-start">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber mb-3">
              Voice-native
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
              An interviewer that actually listens.
            </h2>
            <p className="mt-5 text-sm text-paper-dim leading-relaxed">
              Mentrax runs full mock interviews over voice: it speaks with
              synthesized audio, transcribes your spoken answer with the
              browser&apos;s speech recognition, waits out a 5-second silence
              to know you&apos;re done, and adapts the next question to your
              resume and the role.
            </p>

            <div className="mt-8 space-y-3">
              {[
                ["Mic gates while the AI speaks", "no talking over the interviewer"],
                ["Live captions as you speak", "Web Speech API, client-side"],
                ["Silence detection ends your turn", "5s pause → auto-submit"],
                ["Gemini scores the full transcript", "ratings rendered as bars"],
              ].map(([title, sub]) => (
                <div key={title} className="flex gap-3 items-start">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-wire flex-shrink-0" />
                  <div>
                    <div className="text-sm text-paper">{title}</div>
                    <div className="text-xs text-slate font-mono">{sub}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              {TYPES.map((t) => (
                <span
                  key={t}
                  className="font-mono text-[10.5px] uppercase tracking-wide px-2.5 py-1.5 rounded-full border border-line text-slate"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="rounded-[16px] border border-line bg-ink-soft overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-3 bg-ink-raised/60">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-wire/70" />
                <span className="ml-3 font-mono text-[11px] text-slate">
                  mock interview room
                </span>
              </div>
            </div>
            <div className="p-5 sm:p-7">
              {!config ? (
                <InterviewSetup onReady={setConfig} />
              ) : (
                <InterviewRoom config={config} onExit={() => setConfig(null)} />
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
