# Mentrax AI — frontend

A product front end for **Mentrax** — an AI teaching engine that turns
textbook chapters into narrated Manim animations, plus a voice-native AI
mock interviewer. Built with Next.js 16, TypeScript, Tailwind v4, and
Framer Motion, and wired directly to the FastAPI backend's real endpoints.

## What's in here

- **Hero + signature pipeline visual** — the six-stage render pipeline
  (PDF → plan → Manim → TTS → Celery → Redis stream) as a live, animated
  diagram.
- **Live console** (`#console`) — calls the real backend from the browser:
  - *Course intake*: `POST /create_course` → `POST /upload_book` → pick a
    parsed chapter → `POST /start_teaching`.
  - *Doubt solver*: a chat UI against `POST /doubt`.
  - *Render stream*: opens the raw `/ws/` WebSocket and renders whatever
    Celery pushes onto the per-user Redis stream.
- **Mock interview** (`#interview`) — preferences form → camera/mic
  permissions → `POST /create_mock` → `POST /start_mock` → voice playback +
  Web Speech API transcription with 5s silence detection → `POST /mock` loop
  → `POST /fetch_results` rendered as animated rating bars.
- **Tech stack** section for recruiters skimming the architecture.

Every network call lives in `src/lib/api.ts`. If no backend is configured,
the site runs in **demo mode**: the pipeline animation, mock interview flow,
and copy all still work using simulated responses, so the page never looks
broken — it just says so honestly via the status badge in the navbar and
console window chrome.

## Running locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

## Connecting your backend

1. Deploy `manim-backend` somewhere reachable over HTTPS (Render, Railway,
   Fly.io, a VPS — anywhere that can run FastAPI + Celery + Redis + Manim's
   system dependencies long-term; Vercel itself can't host this backend,
   since Manim rendering and Celery workers need a persistent server, not
   serverless functions).
2. Make sure CORS is open to your frontend's deployed origin (the backend's
   `main.py` already allows `*`).
3. Set the environment variable:

   ```bash
   NEXT_PUBLIC_API_URL=https://your-backend.example.com
   ```

   Locally, copy `.env.local.example` to `.env.local` and fill it in.

4. The WebSocket endpoint is derived automatically from the same URL
   (`wss://your-backend.example.com/ws/`).

## Deploying to Vercel

```bash
npm install -g vercel   # if you don't have it
vercel
```

Or, push this folder to a GitHub repo and import it in the
[Vercel dashboard](https://vercel.com/new) — Next.js is auto-detected, no
build configuration needed. Add `NEXT_PUBLIC_API_URL` under
**Project Settings → Environment Variables** before your first deploy (or
redeploy after adding it).

## Notes on the backend's current state

A few endpoints in `manim-backend` are stubbed for local development and
will need attention before a real demo:

- `get_user_id()` is hardcoded to `"user123"` — fine for a single-user demo,
  but swap in real auth before sharing the link publicly.
- `/fetch_results` reads session data from Redis with `redis_client.hgetall`,
  but `/create_mock` only ever writes to a JSON file on disk — so
  `interview_type` will read back empty on `/fetch_results` unless you wire
  that read through to the same file, or actually persist to Redis at
  creation time.
- Uploaded PDFs, rendered videos, and interview audio are written to local
  disk (`uploads/`, `CONTENT/`) — on most serverless or ephemeral hosts
  those won't survive a redeploy, so for production you'd want to point
  `UPLOAD_DIR` and `CONTENT` at S3/Cloudinary (boto3 and cloudinary are
  already in `requirements.txt`).

None of this blocks the frontend — the console is built to fail soft and
surface whatever the backend actually returns.

## Project structure

```
src/
  app/            — root layout, global styles, page composition
  components/      — Hero, pipeline visuals, console tabs, interview room
  lib/api.ts       — typed fetch client for every backend endpoint used here
  fonts/           — self-hosted Space Grotesk, JetBrains Mono, Inter
```
