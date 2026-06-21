export default function Footer() {
  return (
    <footer className="relative border-t border-line">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="grid h-6 w-6 place-items-center rounded-[6px] border border-line bg-ink-raised">
                <span className="h-1.5 w-1.5 rounded-full bg-amber" />
              </span>
              <span className="font-display text-sm font-semibold">
                Mentrax<span className="text-amber">.</span>ai
              </span>
            </div>
            <p className="text-xs text-slate max-w-sm leading-relaxed">
              An AI teaching engine and voice-native mock interviewer, designed
              and built end to end — API, render pipeline, and this interface.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <a href="mailto:devxvirat@gmail.com" className="hover:text-amber transition-colors">
              devxvirat@gmail.com
            </a>
            <a
              href="https://linkedin.com/in/virat-patel-28ab48285"
              target="_blank"
              rel="noreferrer"
              className="hover:text-amber transition-colors"
            >
              linkedin.com/in/virat-patel-28ab48285
            </a>
            <span className="text-slate">+91 83194 02171</span>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-line flex flex-col sm:flex-row gap-3 justify-between font-mono text-[11px] text-slate">
          <span>Built by Virat — FastAPI · Celery · Manim · Next.js</span>
          <span>© {new Date().getFullYear()} Mentrax AI</span>
        </div>
      </div>
    </footer>
  );
}
