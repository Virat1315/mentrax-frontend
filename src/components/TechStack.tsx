"use client";

import { motion } from "framer-motion";

const STACK = [
  {
    group: "API layer",
    items: ["FastAPI", "Pydantic v2", "WebSockets", "python-multipart"],
  },
  {
    group: "Async & queues",
    items: ["Celery", "Redis (broker + streams)", "asyncio"],
  },
  {
    group: "AI / generation",
    items: ["Gemini 2.0 Flash", "Manim", "gTTS", "moviepy"],
  },
  {
    group: "Document processing",
    items: ["PyMuPDF", "PyPDF2", "FAISS"],
  },
  {
    group: "Infra",
    items: ["Docker", "Gunicorn + Uvicorn", "Cloudinary", "boto3 / S3"],
  },
  {
    group: "This frontend",
    items: ["Next.js 16", "TypeScript", "Tailwind v4", "Framer Motion"],
  },
];

export default function TechStack() {
  return (
    <section id="stack" className="relative py-24 sm:py-32 border-t border-line">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-12">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber mb-3">
            Under the hood
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight max-w-lg">
            Built like production, not a notebook
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-8">
          {STACK.map((s, i) => (
            <motion.div
              key={s.group}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: i * 0.05 }}
            >
              <div className="font-mono text-[10.5px] uppercase tracking-wider text-slate mb-3 pb-3 border-b border-line">
                {s.group}
              </div>
              <ul className="space-y-2">
                {s.items.map((item) => (
                  <li
                    key={item}
                    className="text-[13.5px] text-paper-dim flex items-center gap-2"
                  >
                    <span className="h-1 w-1 rounded-full bg-line flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
