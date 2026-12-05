@AGENTS.md

# English Learning Hub – rules for AI assistants
- Next.js 16 (App Router, `proxy.ts` instead of middleware, `cacheComponents` on). Read `node_modules/next/dist/docs/` before using unfamiliar APIs.
- The curriculum in `data/curriculum/days.ts` is the approved sequence. Never reorder or silently change it.
- Never invent resource URLs or mark a resource "available"/set `lastCheckedAt` without actually checking it.
- Original content only in `data/curriculum/details.ts` (no copied copyrighted text). Learner level starts at A2.
- No AI API integration (owner decision): do not add Anthropic/other AI API calls, keys or endpoints. Tutor feedback uses the manual copy-to-Claude-Chat workflow, and the UI must not claim the site talks to Claude.
- After changing curriculum data run `npm run db:seed-sql`, then `npm test` and `npm run db:test`.
- UI text is Vietnamese; lesson content is English with Vietnamese explanations.
