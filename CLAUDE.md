@AGENTS.md

# English Learning Hub – rules for AI assistants
- Next.js 16 (App Router, `proxy.ts` instead of middleware, `cacheComponents` on). Read `node_modules/next/dist/docs/` before using unfamiliar APIs.
- The curriculum in `data/curriculum/days.ts` is the approved sequence. Never reorder or silently change it.
- Never invent resource URLs or mark a resource "available"/set `lastCheckedAt` without actually checking it.
- Original content only in `data/curriculum/details.ts` (no copied copyrighted text). Learner level starts at A2.
- AI calls (Phase 4) must be server-side; never expose API keys via `NEXT_PUBLIC_*`.
- After changing curriculum data run `npm run db:seed-sql`, then `npm test` and `npm run db:test`.
- UI text is Vietnamese; lesson content is English with Vietnamese explanations.
