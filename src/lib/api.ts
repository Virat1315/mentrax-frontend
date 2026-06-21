// Thin client for the Mentrax FastAPI backend.
// Configure NEXT_PUBLIC_API_URL in your Vercel project or .env.local.
// In local development, this falls back to http://localhost:8000 if no env var is set.
// Every call here fails soft — the UI is designed to look and feel complete
// even if the backend is offline or asleep.

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  (process.env.NODE_ENV === "development" ? "http://localhost:8000" : "");

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

function ensureConfigured() {
  if (!API_URL) {
    throw new ApiError(
      "No backend connected yet. Set NEXT_PUBLIC_API_URL to your deployed Mentrax API."
    );
  }
}

async function handle(res: Response) {
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const j = await res.json();
      detail = j.detail || j.message || detail;
    } catch {
      /* ignore */
    }
    throw new ApiError(detail, res.status);
  }
  return res.json();
}

export async function checkHealth(): Promise<boolean> {
  if (!API_URL) return false;
  try {
    const res = await fetch(`${API_URL}/all_courses`, {
      method: "GET",
      signal: AbortSignal.timeout(6000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function createCourse(courseName: string) {
  ensureConfigured();
  const form = new FormData();
  form.append("course_name", courseName);
  const res = await fetch(`${API_URL}/create_course`, {
    method: "POST",
    body: form,
  });
  return handle(res);
}

export async function getAllCourses() {
  ensureConfigured();
  const res = await fetch(`${API_URL}/all_courses`);
  return handle(res);
}

export async function uploadBook(params: {
  file: File;
  indexStartPage: number;
  indexEndPage: number;
  courseName: string;
}) {
  ensureConfigured();
  const form = new FormData();
  form.append("file", params.file);
  form.append("index_start_page", String(params.indexStartPage));
  form.append("index_end_page", String(params.indexEndPage));
  form.append("course_name", params.courseName);
  const res = await fetch(`${API_URL}/upload_book`, {
    method: "POST",
    body: form,
  });
  return handle(res);
}

export async function startTeaching(payload: {
  course_name: string;
  content_type: "books" | "others";
  pdf_name: string;
  chapter_name: string;
  mode?: string;
  previous_knowledge?: string;
  education_level?: string;
  language?: string;
  pdf_page_for_book_page_1?: number;
  voice: boolean;
}) {
  ensureConfigured();
  const res = await fetch(`${API_URL}/start_teaching`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handle(res);
}

export async function askDoubt(payload: {
  question: string;
  context?: string;
  chapter?: string;
  book?: string;
}) {
  ensureConfigured();
  const res = await fetch(`${API_URL}/doubt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handle(res);
}

export async function createMock(payload: {
  resume?: File | null;
  jobDescription: string;
  interviewType: string;
  jobRole: string;
  duration: string;
}) {
  ensureConfigured();
  const form = new FormData();
  if (payload.resume) form.append("resume", payload.resume);
  form.append("job_description", payload.jobDescription);
  form.append("interview_type", payload.interviewType);
  form.append("job_role", payload.jobRole);
  form.append("duration", payload.duration);
  const res = await fetch(`${API_URL}/create_mock`, {
    method: "POST",
    body: form,
  });
  return handle(res);
}

export async function startMock(sessionId: string) {
  ensureConfigured();
  const res = await fetch(`${API_URL}/start_mock`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId }),
  });
  return handle(res);
}

export async function mockTurn(sessionId: string, userText: string) {
  ensureConfigured();
  const res = await fetch(`${API_URL}/mock`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId, user_text: userText }),
  });
  return handle(res);
}

export async function fetchMockResults(sessionId: string) {
  ensureConfigured();
  const form = new FormData();
  form.append("session_id", sessionId);
  const res = await fetch(`${API_URL}/fetch_results`, {
    method: "POST",
    body: form,
  });
  return handle(res);
}

export function wsUrl(): string {
  if (!API_URL) return "";
  return API_URL.replace(/^http/, "ws") + "/ws/";
}
