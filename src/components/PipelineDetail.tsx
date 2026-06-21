"use client";

import { motion } from "framer-motion";

const STEPS = [
  {
    n: "01",
    title: "Chapter ingestion",
    body: "A textbook PDF is uploaded with the index page range. PyMuPDF parses the table of contents into a topic → page map, scoped per course and per user.",
    tag: "POST /upload_book",
  },
  {
    n: "02",
    title: "Lecture planning",
    body: "Gemini reads the chapter, the requested mode (deep dive or revise), and the learner's stated level, then drafts a topic-by-topic teaching plan with explicit pacing.",
    tag: "animation_plan.py",
  },
  {
    n: "03",
    title: "Scene choreography",
    body: "Each plan step compiles to Manim scene code — shapes, transforms, and on-screen text are generated programmatically, not hand-animated.",
    tag: "manim_run.py",
  },
  {
    n: "04",
    title: "Narration synthesis",
    body: "gTTS renders the matching voiceover per scene; audio chunks are timed against the animation so narration and motion land in sync.",
    tag: "text_to_audio_chunks()",
  },
  {
    n: "05",
    title: "Async render queue",
    body: "A Celery worker (pcc.delay) runs the whole chapter job off the request thread, so uploading a 40-page chapter never blocks the API.",
    tag: "celery + redis broker",
  },
  {
    n: "06",
    title: "Live delivery",
    body: "As each clip finishes, it's pushed onto a per-user Redis stream and pushed to the browser over a raw WebSocket the instant it's ready.",
    tag: "redis.xadd → /ws/",
  },
];

export default function PipelineDetail() {
  return (
    <section id="pipeline" className="relative py-24 sm:py-32 border-t border-line">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-14">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber mb-3">
              Pipeline
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight max-w-lg">
              Six stages, one Celery job
            </h2>
          </div>
          <p className="max-w-sm text-sm text-paper-dim leading-relaxed">
            Nothing here is a mock. Every stage below maps to a real module
            in the backend — the chapter never waits on a human to animate,
            narrate, or publish it.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-line rounded-[14px] overflow-hidden border border-line">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
              className="group bg-ink-soft hover:bg-ink-raised transition-colors p-6 sm:p-7 flex flex-col"
            >
              <div className="flex items-center justify-between mb-5">
                <span className="font-mono text-xs text-slate">{s.n}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-line group-hover:bg-amber transition-colors" />
              </div>
              <h3 className="font-display text-lg font-medium mb-2.5">
                {s.title}
              </h3>
              <p className="text-[13.5px] leading-relaxed text-paper-dim flex-1">
                {s.body}
              </p>
              <code className="mt-5 font-mono text-[10.5px] text-wire/80 block">
                {s.tag}
              </code>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
