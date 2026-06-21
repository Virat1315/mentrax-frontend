"use client";

import { useState } from "react";

export type InterviewConfig = {
  interviewType: string;
  jobRole: string;
  duration: string;
  jobDescription: string;
  resume: File | null;
};

const INTERVIEW_TYPES = [
  "HR round",
  "DSA round",
  "System design round",
  "Project discussion",
  "General interview",
  "Behavioural round",
  "Aptitude round",
  "OA round",
];

const JOB_ROLES = [
  "Product Manager",
  "SDE",
  "Full Stack Developer",
  "Data Scientist",
  "ML Engineer",
  "AI Engineer",
  "Solution Architect",
  "DevOps Engineer",
];

const DURATIONS = ["15 mins", "30 mins", "45 mins", "1 hr"];

export default function InterviewSetup({
  onReady,
}: {
  onReady: (c: InterviewConfig) => void;
}) {
  const [interviewType, setInterviewType] = useState(INTERVIEW_TYPES[0]);
  const [jobRole, setJobRole] = useState(JOB_ROLES[0]);
  const [duration, setDuration] = useState(DURATIONS[1]);
  const [jobDescription, setJobDescription] = useState("");
  const [resume, setResume] = useState<File | null>(null);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Interview type"
          value={interviewType}
          onChange={setInterviewType}
          options={INTERVIEW_TYPES}
        />
        <Select
          label="Job role"
          value={jobRole}
          onChange={setJobRole}
          options={JOB_ROLES}
        />
      </div>

      <Select
        label="Duration"
        value={duration}
        onChange={setDuration}
        options={DURATIONS}
      />

      <label className="block">
        <span className="font-mono text-[10.5px] uppercase tracking-wider text-slate mb-1.5 block">
          Job description (optional)
        </span>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          rows={3}
          placeholder="Paste the JD to get role-specific questions…"
          className="w-full bg-ink-raised border border-line rounded-[8px] px-3 py-2.5 text-sm text-paper placeholder:text-slate font-mono resize-none"
        />
      </label>

      <label className="block">
        <span className="font-mono text-[10.5px] uppercase tracking-wider text-slate mb-1.5 block">
          Resume (optional, PDF)
        </span>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setResume(e.target.files?.[0] ?? null)}
          className="w-full text-xs font-mono text-slate file:mr-3 file:py-2 file:px-3 file:rounded-[6px] file:border file:border-line file:bg-ink-raised file:text-paper file:text-xs file:font-mono"
        />
      </label>

      <button
        onClick={() =>
          onReady({ interviewType, jobRole, duration, jobDescription, resume })
        }
        className="w-full font-mono text-xs uppercase tracking-wider px-4 py-3 rounded-[8px] bg-amber text-ink font-medium glow-amber hover:brightness-110 transition-all"
      >
        Save preferences & continue
      </button>
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="font-mono text-[10.5px] uppercase tracking-wider text-slate mb-1.5 block">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-ink-raised border border-line rounded-[8px] px-3 py-2.5 text-sm text-paper font-mono appearance-none"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}
