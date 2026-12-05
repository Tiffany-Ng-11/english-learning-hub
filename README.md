# English Learning Hub

Ứng dụng học tiếng Anh cá nhân: lộ trình 6 tháng / 182 ngày, 45 phút mỗi ngày, 4 kỹ năng.
This repo currently covers **Phase 1 (foundation)**, **Phase 2 (curriculum engine)** and **Phase 3 (four-skill practice)** and **Phase 4 (AI tutor)** of the blueprint.

## What works now
- Dashboard: today's day/week/month, topic, 5-item checklist, completion %, streak, total study time, review items (1-3-7-14-30 days), 7-day summary, "Start Today's Lesson".
- Roadmap of all 182 days (fixed order from the blueprint), with per-day and per-month progress.
- Daily lesson page: objective, situation, 4 skill activities, resource links with metadata, self-assessment criteria, review links, 45-minute timer (pause/resume, survives reloads), completion checklist.
- Week 1 (days 1–7) has full original content: listening scripts (played with the browser's speech synthesis), reading passages, questions with answer keys, speaking prompts, writing tasks, vocabulary (with Vietnamese meanings) and grammar.
- Days 8–182: blueprint tasks split into the 4 skills + library resources. Where the blueprint has no task for a skill, the app adds a clearly labelled "suggested" activity.
- Writing editor on every lesson: live word count vs. target, draft autosave (browser), submit, history of submissions (original text always kept). Submitting ticks "Viết".
- Speaking recorder on every lesson: optional prep countdown, record (MediaRecorder, max 5 min), playback, re-record, save. Saving ticks "Nói". Optional transcript via the browser's speech recognition (opt-in; on Chrome audio is sent to Google for recognition) – editable, plus a words-per-minute indicator. No pronunciation scoring is claimed.
- Listening/Reading quiz scores are saved when answers are revealed after all multiple-choice items are answered.
- AI feedback (Claude `claude-opus-5-5`, server-side only, structured output): writing and speaking-transcript feedback with errors by category, Vietnamese explanations, corrected version (meaning kept), more natural version, practice recommendation and next exercise. "Rewrite" loads the original text so the learner fixes it themselves. Output is schema-validated and sanitized before saving (quotes not in the learner's text, unchanged "corrections" and transcript-based pronunciation claims are dropped).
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
2. In the SQL editor run `database/migrations/0001_schema.sql`, `0002_seed_curriculum.sql`, then `0003_recordings_storage.sql` (private `recordings` bucket + owner-only policies) and `0004_error_tracking.sql`.
3. Put the project URL and publishable (or anon) key in `.env.local`.
4. Auth → URL configuration: add your site URL. For email confirmation, set the "Confirm signup" template link to
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email` (the default `?code=` flow also works).

## AI tutor
**No API key?** Every submission has a "Sao chép để hỏi Claude" button: it copies a ready prompt (lesson, task, learner text, A2 teaching rules, JSON output format) and opens claude.ai. Paste Claude's reply back into the app (optional) to save the feedback and mistakes; the JSON is validated the same way as API output.

Set `ANTHROPIC_API_KEY` on the server (e.g. in `.env.local` or Vercel env vars). The key is only read in `lib/ai/` route code. With Supabase configured, only signed-in users can call `/api/ai-feedback`. In local trial mode, set `AI_ALLOW_ANONYMOUS=true` to try it. Requests use server-side refusal fallbacks (`fallbacks: "default"`). Prompts live in `prompts/`.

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
5. Progress dashboard, assessments, spaced repetition · 6. Testing & Vercel deploy.
