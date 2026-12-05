import type { Resource } from "@/lib/curriculum/types";

/**
 * Resource library seeded from the blueprint (Part 4).
 *
 * IMPORTANT – honesty rules:
 * - URLs come from the learner's blueprint. They have NOT been verified by this app yet,
 *   so `availabilityStatus` is "unverified" and `lastCheckedAt` is null.
 *   Run `npm run check-links` to check them and update these fields.
 * - Levels and durations are estimates for planning, not provider-confirmed metadata.
 * - These are library/section pages, not lesson-specific episodes. The lesson tells the
 *   learner which topic to look for. Replace with a specific page URL any time (manual link replacement).
 */
export const RESOURCES: Resource[] = [
  // Listening
  { id: "bc-listening", title: "LearnEnglish – Listening skills", provider: "British Council", url: "https://learnenglish.britishcouncil.org/skills/listening", skills: ["listening"], cefrLevel: "A1–C1 (estimated)", tags: ["everyday", "workplace"], estimatedMinutes: 10, lastCheckedAt: null, availabilityStatus: "unverified", alternativeId: "elllo" },
  { id: "bbc-le", title: "BBC Learning English", provider: "BBC", url: "https://www.bbc.co.uk/learningenglish", skills: ["listening", "speaking", "grammar"], cefrLevel: "A2–B2 (estimated)", tags: ["everyday", "news"], estimatedMinutes: 10, lastCheckedAt: null, availabilityStatus: "unverified", alternativeId: "voa-le" },
  { id: "voa-le", title: "VOA Learning English", provider: "Voice of America", url: "https://learningenglish.voanews.com/", skills: ["listening", "reading"], cefrLevel: "A2–B1 (estimated)", tags: ["news", "everyday"], estimatedMinutes: 10, lastCheckedAt: null, availabilityStatus: "unverified", alternativeId: "bbc-le" },
  { id: "elllo", title: "ELLLO – English Listening Lesson Library Online", provider: "ELLLO", url: "https://elllo.org/", skills: ["listening"], cefrLevel: "A1–B2 (estimated)", tags: ["everyday", "conversation", "accents"], estimatedMinutes: 10, lastCheckedAt: null, availabilityStatus: "unverified", alternativeId: "bc-listening" },
  // Speaking & pronunciation
  { id: "youglish", title: "YouGlish – hear words in real videos", provider: "YouGlish", url: "https://youglish.com/", skills: ["speaking"], cefrLevel: "All levels", tags: ["pronunciation"], estimatedMinutes: 5, lastCheckedAt: null, availabilityStatus: "unverified", alternativeId: "cambridge-dict" },
  { id: "cambridge-dict", title: "Cambridge Dictionary (pronunciation & meaning)", provider: "Cambridge University Press", url: "https://dictionary.cambridge.org/", skills: ["speaking", "vocabulary"], cefrLevel: "All levels", tags: ["pronunciation", "vocabulary"], estimatedMinutes: 5, lastCheckedAt: null, availabilityStatus: "unverified", alternativeId: "youglish" },
  { id: "bbc-pron", title: "BBC Learning English – Pronunciation", provider: "BBC", url: "https://www.bbc.co.uk/learningenglish/english/features/pronunciation", skills: ["speaking"], cefrLevel: "A2–B2 (estimated)", tags: ["pronunciation"], estimatedMinutes: 10, lastCheckedAt: null, availabilityStatus: "unverified", alternativeId: "youglish" },
  // Reading
  { id: "bc-reading", title: "LearnEnglish – Reading skills", provider: "British Council", url: "https://learnenglish.britishcouncil.org/skills/reading", skills: ["reading"], cefrLevel: "A1–C1 (estimated)", tags: ["everyday", "workplace"], estimatedMinutes: 10, lastCheckedAt: null, availabilityStatus: "unverified", alternativeId: "news-in-levels" },
  { id: "news-in-levels", title: "News in Levels", provider: "News in Levels", url: "https://www.newsinlevels.com/", skills: ["reading", "listening"], cefrLevel: "A1–B1 (estimated)", tags: ["news"], estimatedMinutes: 10, lastCheckedAt: null, availabilityStatus: "unverified", alternativeId: "voa-le" },
  // Writing
  { id: "write-improve", title: "Write & Improve", provider: "Cambridge English", url: "https://writeandimprove.com/", skills: ["writing"], cefrLevel: "A1–C1 (estimated)", tags: ["feedback"], estimatedMinutes: 10, lastCheckedAt: null, availabilityStatus: "unverified", alternativeId: "bc-writing" },
  { id: "bc-writing", title: "LearnEnglish – Writing skills", provider: "British Council", url: "https://learnenglish.britishcouncil.org/skills/writing", skills: ["writing"], cefrLevel: "A1–C1 (estimated)", tags: ["emails", "messages"], estimatedMinutes: 10, lastCheckedAt: null, availabilityStatus: "unverified", alternativeId: "write-improve" },
  // Grammar & vocabulary
  { id: "bc-grammar", title: "LearnEnglish – Grammar", provider: "British Council", url: "https://learnenglish.britishcouncil.org/grammar", skills: ["grammar"], cefrLevel: "A1–C1 (estimated)", tags: ["grammar"], estimatedMinutes: 5, lastCheckedAt: null, availabilityStatus: "unverified", alternativeId: "cambridge-english" },
  { id: "cambridge-english", title: "Cambridge English – Learning English", provider: "Cambridge English", url: "https://www.cambridgeenglish.org/learning-english/", skills: ["grammar", "vocabulary"], cefrLevel: "All levels", tags: ["practice"], estimatedMinutes: 5, lastCheckedAt: null, availabilityStatus: "unverified", alternativeId: "bc-grammar" },
];
