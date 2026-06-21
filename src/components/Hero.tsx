"use client";

import { motion } from "framer-motion";
import PipelineHero from "./PipelineHero";

export default function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28"
    >
      <div className="absolute inset-0 grid-bg [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_10%,transparent_70%)]" />
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[480px] w-[780px] rounded-full bg-amber/10 blur-[120px]" />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-slate mb-7"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-wire pulse-dot" />
          FastAPI · Celery · Redis Streams · Gemini · Manim
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-[2.6rem] leading-[1.04] sm:text-[4.2rem] font-semibold tracking-tight max-w-4xl"
        >
          Your textbook,
          <br />
          <span className="text-gradient-amber">rendered into motion.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-paper-dim"
        >
          Mentrax ingests a PDF chapter, plans the lecture with Gemini,
          choreographs a Manim animation, narrates it with synthesized voice,
          and streams the finished video back over a live Redis channel —
          end to end, no human in the loop.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="mt-9 flex flex-wrap items-center gap-4"
        >
          <a
            href="#console"
            className="font-mono text-[13px] uppercase tracking-wider px-5 py-3 rounded-[8px] bg-amber text-ink font-medium glow-amber hover:brightness-110 transition-all"
          >
            Open the live console
          </a>
          <a
            href="#pipeline"
            className="font-mono text-[13px] uppercase tracking-wider px-5 py-3 rounded-[8px] border border-line text-paper hover:border-paper-dim transition-colors"
          >
            See the pipeline ↓
          </a>
        </motion.div>

        {/* Signature element: the render pipeline strip */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="mt-16"
        >
          <PipelineHero />
        </motion.div>
      </div>
    </section>
  );
}
