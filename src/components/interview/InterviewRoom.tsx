"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  createMock,
  startMock,
  mockTurn,
  fetchMockResults,
  ApiError,
  API_URL,
} from "@/lib/api";
import { InterviewConfig } from "./InterviewSetup";
import ResultsPanel from "./ResultsPanel";

type Phase =
  | "permissions"
  | "creating"
  | "ready"
  | "ai_speaking"
  | "listening"
  | "thinking"
  | "ended"
  | "results"
  | "error";

// Minimal shape of the Web Speech Recognition API so we can use it without
// pulling in a heavy type dependency.
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}
interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export default function InterviewRoom({
  config,
  onExit,
}: {
  config: InterviewConfig;
  onExit: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("permissions");
  const [micOk, setMicOk] = useState(false);
  const [camOk, setCamOk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [aiText, setAiText] = useState("");
  const [transcript, setTranscript] = useState("");
  const [results, setResults] = useState<{
    ratings: Record<string, number>;
    conclusion: string;
  } | null>(null);
  const [demo, setDemo] = useState(!API_URL);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const silenceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ---- Permissions ----
  async function requestPermissions() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: true,
      });
      setMicOk(true);
      setCamOk(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
    } catch {
      // Fall back: try audio only, since camera is optional for the demo
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        setMicOk(true);
      } catch {
        setError(
          "Camera/mic access was blocked. You can still continue in text mode."
        );
      }
    }
  }

  async function beginInterview() {
    setPhase("creating");
    setError(null);
    if (!API_URL) {
      // Demo mode — fully simulated, no network calls.
      setDemo(true);
      setSessionId("demo-session");
      setTimeout(() => {
        speak(
          `Hello and welcome to your ${config.interviewType} interview for the ${config.jobRole} position. I'll be your interviewer today. Let's get started — could you please introduce yourself briefly?`
        );
      }, 400);
      return;
    }
    try {
      const res = await createMock({
        resume: config.resume,
        jobDescription: config.jobDescription || "Not provided.",
        interviewType: config.interviewType,
        jobRole: config.jobRole,
        duration: config.duration,
      });
      const sid = res.session_id as string;
      setSessionId(sid);
      const start = await startMock(sid);
      speak(start.text, start.voice);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not start the interview.");
      setPhase("error");
    }
  }

  function speak(text: string, voiceB64?: string) {
    setAiText(text);
    setPhase("ai_speaking");
    if (voiceB64) {
      try {
        const audio = new Audio(`data:audio/mp3;base64,${voiceB64}`);
        audioRef.current = audio;
        audio.onended = () => startListening();
        audio.play().catch(() => startListening());
        return;
      } catch {
        /* fall through to timed fallback */
      }
    }
    // Demo / fallback: estimate speaking duration from text length
    const ms = Math.min(7000, Math.max(2200, text.length * 45));
    setTimeout(() => startListening(), ms);
  }

  function startListening() {
    setTranscript("");
    setPhase("listening");

    const SpeechRecognitionImpl =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionImpl || !micOk) {
      // No STT available — demo mode still lets the flow continue manually.
      return;
    }

    const recognition: SpeechRecognitionLike = new SpeechRecognitionImpl();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    let finalText = "";

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) finalText += res[0].transcript + " ";
        else interim += res[0].transcript;
      }
      setTranscript((finalText + interim).trim());
      resetSilenceTimer(() => submitAnswer((finalText || interim).trim()));
    };

    recognition.onerror = () => {};
    recognition.onend = () => {};

    recognitionRef.current = recognition;
    recognition.start();
    resetSilenceTimer(() => {
      if (finalText.trim()) submitAnswer(finalText.trim());
    });
  }

  function resetSilenceTimer(onSilence: () => void) {
    if (silenceTimer.current) clearTimeout(silenceTimer.current);
    silenceTimer.current = setTimeout(onSilence, 5000);
  }

  async function submitAnswer(text: string) {
    recognitionRef.current?.stop();
    if (silenceTimer.current) clearTimeout(silenceTimer.current);
    if (!text) return;
    setPhase("thinking");

    if (demo || !sessionId || sessionId === "demo-session") {
      setTimeout(() => {
        const followups = [
          "That's helpful context — can you walk me through a time you had to make a tradeoff with limited data?",
          "Good. What would you say was the hardest part of that project, and how did you resolve it?",
          "Understood. Thanks for your time today — that's all the questions I have. You did well overall.",
        ];
        const idx = Math.min(2, Math.floor(Math.random() * followups.length));
        const flag = idx === 2 ? 0 : 1;
        if (flag === 0) {
          speak(followups[idx]);
          setTimeout(() => setPhase("ended"), 3500);
        } else {
          speak(followups[idx]);
        }
      }, 1200);
      return;
    }

    try {
      const res = await mockTurn(sessionId, text);
      if (res.flag === 0) {
        speak(res.text, res.voice);
        setTimeout(() => setPhase("ended"), 4000);
      } else {
        speak(res.text, res.voice);
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Lost connection mid-interview.");
      setPhase("error");
    }
  }

  async function leaveAndScore() {
    setPhase("thinking");
    if (demo || !sessionId || sessionId === "demo-session") {
      setTimeout(() => {
        setResults({
          ratings: {
            "Communication Skills": 8,
            Confidence: 7,
            "Relevant Experience": 8,
            "Problem Solving": 7,
            "Overall Impression": 8,
          },
          conclusion:
            "Strong, structured answers with clear examples. Tighten up conciseness on long answers and quantify impact more explicitly where possible.",
        });
        setPhase("results");
      }, 900);
      return;
    }
    try {
      const res = await fetchMockResults(sessionId);
      setResults(res);
      setPhase("results");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not fetch results.");
      setPhase("error");
    }
  }

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (silenceTimer.current) clearTimeout(silenceTimer.current);
      audioRef.current?.pause();
    };
  }, []);

  if (phase === "results" && results) {
    return <ResultsPanel results={results} onRestart={onExit} />;
  }

  if (phase === "permissions") {
    return (
      <div className="space-y-5">
        <p className="text-sm text-paper-dim leading-relaxed">
          Mentrax needs your camera and mic the same way a real interview
          would. Grant access, confirm both are live, then start.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <PermissionCard label="Camera" ok={camOk} />
          <PermissionCard label="Microphone" ok={micOk} />
        </div>

        <video
          ref={videoRef}
          muted
          playsInline
          className={`w-full rounded-[10px] border border-line bg-ink aspect-video object-cover ${
            camOk ? "" : "hidden"
          }`}
        />

        {error && (
          <p className="text-xs font-mono text-danger border border-danger/30 bg-danger/10 rounded-[8px] px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          {!micOk && !camOk ? (
            <button
              onClick={requestPermissions}
              className="flex-1 font-mono text-xs uppercase tracking-wider px-4 py-3 rounded-[8px] bg-amber text-ink font-medium hover:brightness-110 transition-all"
            >
              Allow camera & mic
            </button>
          ) : (
            <button
              onClick={beginInterview}
              className="flex-1 font-mono text-xs uppercase tracking-wider px-4 py-3 rounded-[8px] bg-amber text-ink font-medium glow-amber hover:brightness-110 transition-all"
            >
              Start interview
            </button>
          )}
          <button
            onClick={onExit}
            className="font-mono text-xs uppercase tracking-wider px-4 py-3 rounded-[8px] border border-line text-slate hover:text-paper transition-colors"
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10.5px] uppercase tracking-wider text-slate">
          {config.interviewType} · {config.jobRole} · {config.duration}
        </span>
        {demo && (
          <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded-full border border-amber/40 text-amber">
            simulated
          </span>
        )}
      </div>

      <div className="rounded-[12px] border border-line bg-ink p-6 min-h-[180px] flex flex-col items-center justify-center text-center gap-4">
        <AnimatePresence mode="wait">
          {phase === "creating" && (
            <Status key="creating" label="Spinning up your interview session…" />
          )}
          {phase === "thinking" && (
            <Status key="thinking" label="Interviewer is thinking…" />
          )}
          {(phase === "ai_speaking" || phase === "ended") && (
            <motion.div
              key="speaking"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <SpeakingIndicator />
              <p className="text-sm text-paper leading-relaxed max-w-md">
                {aiText}
              </p>
            </motion.div>
          )}
          {phase === "listening" && (
            <motion.div
              key="listening"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4 w-full"
            >
              <div className="flex items-center justify-center gap-2 font-mono text-xs uppercase tracking-wider text-wire">
                <span className="h-2 w-2 rounded-full bg-wire pulse-dot" />
                Listening…
              </div>
              <p className="text-sm text-paper-dim min-h-[2.5rem] max-w-md">
                {transcript || (
                  <span className="text-slate italic">
                    Start speaking — I&apos;ll wait for a 5 second pause.
                  </span>
                )}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {error && (
        <p className="text-xs font-mono text-danger border border-danger/30 bg-danger/10 rounded-[8px] px-3 py-2">
          {error}
        </p>
      )}

      {phase === "listening" && !("webkitSpeechRecognition" in window) && (
        <ManualAnswerInput onSubmit={submitAnswer} />
      )}

      <div className="flex justify-center">
        {phase === "ended" ? (
          <button
            onClick={leaveAndScore}
            className="font-mono text-xs uppercase tracking-wider px-5 py-2.5 rounded-[8px] bg-amber text-ink font-medium glow-amber hover:brightness-110 transition-all"
          >
            Leave & view results
          </button>
        ) : (
          <button
            onClick={onExit}
            className="font-mono text-xs uppercase tracking-wider px-4 py-2 rounded-[8px] border border-line text-slate hover:text-paper transition-colors"
          >
            End early
          </button>
        )}
      </div>
    </div>
  );
}

function PermissionCard({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div
      className={`rounded-[8px] border px-3.5 py-3 flex items-center justify-between ${
        ok ? "border-wire/40 bg-wire/5" : "border-line bg-ink-raised/40"
      }`}
    >
      <span className="text-xs font-mono text-paper-dim">{label}</span>
      <span
        className={`font-mono text-[10px] uppercase ${
          ok ? "text-wire" : "text-slate"
        }`}
      >
        {ok ? "ready" : "waiting"}
      </span>
    </div>
  );
}

function Status({ label }: { label: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex items-center gap-2.5 font-mono text-xs text-slate"
    >
      <span className="h-2 w-2 rounded-full bg-amber pulse-dot" />
      {label}
    </motion.div>
  );
}

function SpeakingIndicator() {
  return (
    <div className="flex items-center justify-center gap-2">
      <span className="font-mono text-[11px] uppercase tracking-wider text-amber mr-1">
        AI speaking
      </span>
      {[0, 1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className="wave-bar inline-block w-[3px] h-4 rounded-full bg-amber"
          style={{ animationDelay: `${i * 0.12}s` }}
        />
      ))}
    </div>
  );
}

function ManualAnswerInput({ onSubmit }: { onSubmit: (text: string) => void }) {
  const [val, setVal] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(val);
        setVal("");
      }}
      className="flex gap-2"
    >
      <input
        value={val}
        onChange={(e) => setVal(e.target.value)}
        placeholder="Speech recognition isn't supported here — type your answer"
        className="flex-1 bg-ink-raised border border-line rounded-[8px] px-3 py-2.5 text-sm text-paper placeholder:text-slate font-mono"
      />
      <button
        type="submit"
        className="font-mono text-xs uppercase tracking-wider px-4 rounded-[8px] bg-amber text-ink hover:brightness-110 transition-all"
      >
        Send
      </button>
    </form>
  );
}
