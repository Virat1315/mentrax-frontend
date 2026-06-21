"use client";

import { useRef, useState } from "react";
import { createCourse, uploadBook, startTeaching, ApiError, API_URL } from "@/lib/api";

type Step = "name" | "upload" | "toc" | "queued";

export default function ConsoleCourseTab() {
  const [step, setStep] = useState<Step>("name");
  const [courseName, setCourseName] = useState("Engineering Mechanics");
  const [startPage, setStartPage] = useState(7);
  const [endPage, setEndPage] = useState(9);
  const [file, setFile] = useState<File | null>(null);
  const [toc, setToc] = useState<unknown[] | null>(null);
  const [pdfName, setPdfName] = useState("");
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleCreateCourse() {
    setError(null);
    setLoading(true);
    try {
      await createCourse(courseName);
      setStep("upload");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload() {
    if (!file) {
      setError("Choose a PDF first.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await uploadBook({
        file,
        indexStartPage: startPage,
        indexEndPage: endPage,
        courseName,
      });
      setToc(res.json ?? []);
      setPdfName(file.name);
      setStep("toc");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Upload failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleTeach(chapterName: string) {
    setError(null);
    setLoading(true);
    setSelectedChapter(chapterName);
    try {
      await startTeaching({
        course_name: courseName,
        content_type: "books",
        pdf_name: pdfName,
        chapter_name: chapterName,
        mode: "deep dive",
        previous_knowledge: "beginner",
        education_level: "undergraduate",
        language: "english",
        pdf_page_for_book_page_1: 1,
        voice: true,
      });
      setStep("queued");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not queue the chapter.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-[1fr_1.1fr] gap-8">
      {/* Left: form flow */}
      <div className="space-y-5">
        <Field label="01 · course name" done={step !== "name"}>
          <div className="flex gap-2">
            <input
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              disabled={step !== "name"}
              className="flex-1 bg-ink-raised border border-line rounded-[8px] px-3 py-2.5 text-sm font-mono text-paper placeholder:text-slate disabled:opacity-50"
              placeholder="e.g. Engineering Mechanics"
            />
            {step === "name" && (
              <button
                onClick={handleCreateCourse}
                disabled={loading || !courseName}
                className="font-mono text-xs uppercase tracking-wider px-4 rounded-[8px] bg-amber text-ink disabled:opacity-40 hover:brightness-110 transition-all"
              >
                {loading ? "…" : "Create"}
              </button>
            )}
          </div>
        </Field>

        <Field label="02 · upload chapter PDF" done={step !== "name" && step !== "upload"} disabled={step === "name"}>
          <div className="space-y-2.5">
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf"
              disabled={step !== "upload"}
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full text-xs font-mono text-slate file:mr-3 file:py-2 file:px-3 file:rounded-[6px] file:border file:border-line file:bg-ink-raised file:text-paper file:text-xs file:font-mono disabled:opacity-50"
            />
            <div className="flex gap-2.5">
              <LabeledNumber
                label="TOC start pg"
                value={startPage}
                onChange={setStartPage}
                disabled={step !== "upload"}
              />
              <LabeledNumber
                label="TOC end pg"
                value={endPage}
                onChange={setEndPage}
                disabled={step !== "upload"}
              />
            </div>
            {step === "upload" && (
              <button
                onClick={handleUpload}
                disabled={loading || !file}
                className="font-mono text-xs uppercase tracking-wider px-4 py-2 rounded-[8px] bg-amber text-ink disabled:opacity-40 hover:brightness-110 transition-all w-full"
              >
                {loading ? "Parsing TOC…" : "Upload & extract TOC"}
              </button>
            )}
          </div>
        </Field>

        <Field
          label="03 · pick a chapter to render"
          done={step === "queued"}
          disabled={step !== "toc" && step !== "queued"}
        >
          {step === "toc" || step === "queued" ? (
            <ChapterPicker
              toc={toc}
              onPick={handleTeach}
              loading={loading}
              selected={selectedChapter}
            />
          ) : (
            <p className="text-xs text-slate font-mono">awaiting TOC…</p>
          )}
        </Field>

        {error && (
          <div className="rounded-[8px] border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-xs text-danger font-mono">
            {error}
            {!API_URL && (
              <div className="mt-1 text-slate">
                Demo mode — no backend connected. Set{" "}
                <code>NEXT_PUBLIC_API_URL</code> in your Vercel project.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: response payload */}
      <div className="rounded-[10px] border border-line bg-ink overflow-hidden flex flex-col">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate">
            response
          </span>
          <span className="font-mono text-[10px] text-slate">
            {step === "queued" ? "200 OK" : toc ? "200 OK" : "—"}
          </span>
        </div>
        <pre className="flex-1 p-4 text-[11.5px] leading-relaxed font-mono text-wire/90 overflow-auto max-h-[360px] whitespace-pre-wrap">
{step === "name" &&
`// create a course, then upload a chapter PDF
// to extract its table of contents.

POST /create_course
POST /upload_book
POST /start_teaching`}
{step === "upload" && `// course "${courseName}" created.\n// now upload the chapter PDF.`}
{(step === "toc" || step === "queued") &&
  JSON.stringify(toc, null, 2)}
{step === "queued" &&
`\n\n// queued on Celery ✓
{
  "message": "Processing started for chapter ${selectedChapter}",
  "pdf": "${pdfName}",
  "chapter": "${selectedChapter}"
}`}
        </pre>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
  done,
  disabled,
}: {
  label: string;
  children: React.ReactNode;
  done?: boolean;
  disabled?: boolean;
}) {
  return (
    <div className={disabled ? "opacity-40" : ""}>
      <div className="flex items-center gap-2 mb-2">
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            done ? "bg-wire" : "bg-line"
          }`}
        />
        <span className="font-mono text-[10.5px] uppercase tracking-wider text-slate">
          {label}
        </span>
      </div>
      {children}
    </div>
  );
}

function LabeledNumber({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  return (
    <label className="flex-1">
      <span className="block font-mono text-[10px] text-slate mb-1">
        {label}
      </span>
      <input
        type="number"
        min={1}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full bg-ink-raised border border-line rounded-[6px] px-2.5 py-1.5 text-xs font-mono text-paper disabled:opacity-50"
      />
    </label>
  );
}

function ChapterPicker({
  toc,
  onPick,
  loading,
  selected,
}: {
  toc: unknown[] | null;
  onPick: (chapter: string) => void;
  loading: boolean;
  selected: string | null;
}) {
  if (!toc || toc.length === 0) {
    return (
      <p className="text-xs text-slate font-mono">
        No chapters parsed yet — try a wider TOC page range.
      </p>
    );
  }
  return (
    <div className="space-y-1.5 max-h-48 overflow-auto pr-1">
      {toc.map((item, i) => {
        const name = Array.isArray(item) ? String(item[0]) : String(item);
        const isSelected = selected === name;
        return (
          <button
            key={i}
            disabled={loading}
            onClick={() => onPick(name)}
            className={`w-full text-left px-3 py-2 rounded-[6px] border text-xs font-mono transition-colors flex items-center justify-between gap-2 ${
              isSelected
                ? "border-amber/50 bg-amber/10 text-amber"
                : "border-line bg-ink-raised/50 text-paper-dim hover:border-paper-dim"
            } disabled:opacity-50`}
          >
            <span className="truncate">{name}</span>
            {isSelected && loading && <span className="text-[10px]">queuing…</span>}
            {isSelected && !loading && <span className="text-[10px]">✓ queued</span>}
          </button>
        );
      })}
    </div>
  );
}
