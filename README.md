# English Learning Hub

Ứng dụng học tiếng Anh cá nhân: lộ trình 6 tháng / 182 ngày, 45 phút mỗi ngày, 4 kỹ năng.
This repo covers Phase 1 (foundation), Phase 2 (curriculum engine), Phase 3 (four-skill practice) and the **manual Claude Chat tutor workflow**. The app does **not** call Claude or any other AI API, and needs no API key or paid AI service.

## What works now
- Dashboard: today's day/week/month, topic, 5-item checklist, completion %, streak, total study time, review items (1-3-7-14-30 days), 7-day summary, "Start Today's Lesson".
- Roadmap of all 182 days (fixed order from the blueprint), with per-day and per-month progress.
- Daily lesson page: objective, situation, 4 skill activities, resource links with metadata, self-assessment criteria, review links, 45-minute timer (pause/resume, survives reloads), completion checklist.
- Week 1 (days 1–7) has full original content: listening scripts (played with the browser's speech synthesis), reading passages, questions with answer keys, speaking prompts, writing tasks, vocabulary (with Vietnamese meanings) and grammar.
- Days 8–182: blueprint tasks split into the 4 skills + library resources. Where the blueprint has no task for a skill, the app adds a clearly labelled "suggested" activity.
- Writing editor on every lesson: live word count vs. target, draft autosave (browser), submit, history of submissions (original text always kept). Buttons: Save Draft, submit (saves the original), Complete Activity.
- Speaking recorder on every lesson: optional prep countdown, record (MediaRecorder, max 5 min), playback, re-record, save. "Listen to My Recording" plays saved audio. A transcript can be added later by typing it. Optional transcript via the browser's speech recognition (opt-in; on Chrome audio is sent to Google for recognition) – editable, plus a words-per-minute indicator. No pronunciation scoring is claimed.
- Listening/Reading quiz scores are saved when answers are revealed after all multiple-choice items are answered.
- Claude Chat workflow (manual, no API): each writing submission or speaking transcript has **Copy Exercise + Tutor Prompt** (clipboard API; if blocked, the prompt is shown in a selectable box). The prompt contains the learner's level, today's objective, the original exercise, the answer/transcript and correction rules. The learner pastes it into Claude Chat, then uses **Save Claude Feedback** to store the corrected version, tutor feedback, learning notes and mistakes. Pasting Claude's whole reply pre-fills the form (mistakes not found in the learner's text are skipped). The original answer and corrected version are stored separately; the original cannot be changed. Speaking feedback is transcript-only and never claims to judge pronunciation.
- "Lỗi của tôi" (error tracking): mistakes grouped by category, repeats counted, mark mastered (re-opened if the mistake comes back).
- "Từ vựng" (vocabulary bank): save a lesson's phrases, filter/search, mastery status.
- Learner profile (level, start date, daily minutes, goal, timezone).
- Supabase Auth (email + password) and Postgres schema with row-level security.
- **Trial mode**: without Supabase env vars the app still runs; data is stored in the browser only (recordings in IndexedDB).

## Run locally
```bash
npm install
cp .env.example .env.local   # optional – leave empty for trial mode
npm run dev                  # http://localhost:3000
```

## Connect Supabase
1. Create a Supabase project.
2. In the SQL editor run `database/migrations/0001_schema.sql`, `0002_seed_curriculum.sql`, then `0003_recordings_storage.sql` (private `recordings` bucket + owner-only policies) `0004_error_tracking.sql` and `0005_manual_tutor_review.sql`.
3. Put the project URL and publishable (or anon) key in `.env.local`.
4. Auth → URL configuration: add your site URL. For email confirmation, set the "Confirm signup" template link to
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email` (the default `?code=` flow also works).

## Claude Chat tutor (manual)
The website never contacts Claude. Flow: submit → **Copy Exercise + Tutor Prompt** → paste into Claude Chat yourself → copy the reply → **Save Claude Feedback**. Mistakes go to "Lỗi của tôi" (repeats are counted). Prompt text lives in `prompts/` and `lib/tutor/prompt.ts`; parsing/validation in `lib/tutor/review.ts`.

## Costs
No AI or speech-to-text credits are needed. Speech-to-text is optional and uses the browser's built-in recognition (on Chrome, audio is sent to Google). Hosting (Vercel) and database (Supabase) have their own free-tier limits, which will be documented, with checked figures, in the deploy phase.

## Scripts
| Command | What it does |
|---|---|
| `npm test` | Unit tests (curriculum integrity, stats, timer) |
| `npm run db:test` | Applies migrations to in-memory Postgres and checks seeding + RLS |
| `npm run db:seed-sql` | Regenerates `0002_seed_curriculum.sql` from `data/` |
| `npm run check-links` | Checks resource URLs (prints results; you update the library by hand) |
| `npm run lint` / `npm run typecheck` / `npm run build` | Quality checks |

## Where things live
- `data/curriculum/` – 182-day plan (`days.ts`), weeks/months, hand-written lesson details (`details.ts`).
- `data/resources/library.ts` – resource library. URLs are **not yet verified** (`availabilityStatus: "unverified"`). Replace a link by editing this file.
- `lib/curriculum/` – lesson builder, types, timer logic. `lib/progress/` – stats. `lib/database/` – storage (local + Supabase).
- `database/migrations/` – SQL schema and generated seed.

## Next phases
B. Review Mistakes + spaced review schedule, four-skill progress · C. Weekly/monthly assessments · D. Vercel + Supabase deploy (with free-tier notes) · E. Detailed content for days 8–182.
