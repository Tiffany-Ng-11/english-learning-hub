import { z } from "zod";

/** Error categories from the blueprint (5.5). Keep in sync with error_records.error_category. */
export const ERROR_CATEGORIES = [
  "grammar",
  "vocabulary",
  "word_order",
  "prepositions",
  "articles",
  "verb_tense",
  "sentence_structure",
  "pronunciation",
  "fluency",
  "comprehension",
] as const;
export type ErrorCategory = (typeof ERROR_CATEGORIES)[number];

export const ERROR_CATEGORY_VI: Record<ErrorCategory, string> = {
  grammar: "Ngữ pháp",
  vocabulary: "Từ vựng",
  word_order: "Trật tự từ",
  prepositions: "Giới từ",
  articles: "Mạo từ (a/an/the)",
  verb_tense: "Thì động từ",
  sentence_structure: "Cấu trúc câu",
  pronunciation: "Phát âm",
  fluency: "Độ trôi chảy",
  comprehension: "Hiểu bài",
};

/**
 * Shape requested from the API (structured outputs). Kept free of length limits so the
 * API-side schema stays simple; limits are enforced by `feedbackSchema` below.
 */
export const feedbackOutputSchema = z.object({
  overall_feedback: z.string(),
  strengths: z.array(z.string()),
  errors: z.array(
    z.object({
      category: z.enum(ERROR_CATEGORIES),
      original: z.string(),
      corrected: z.string(),
      explanation_vi: z.string(),
    }),
  ),
  acceptable_alternatives: z.array(z.string()),
  corrected_version: z.string(),
  natural_version: z.string(),
  practice_recommendation: z.string(),
  next_exercise: z.string(),
});

/** Structured feedback returned by the AI tutor (blueprint 6.4), validated before it is saved. */
export const feedbackSchema = z.object({
  overall_feedback: z.string().min(1).max(2000),
  strengths: z.array(z.string().max(300)).max(6),
  errors: z
    .array(
      z.object({
        category: z.enum(ERROR_CATEGORIES),
        original: z.string().min(1).max(500),
        corrected: z.string().min(1).max(500),
        explanation_vi: z.string().min(1).max(600),
      }),
    )
    .max(15),
  /** Optional: phrases that are fine as they are (acceptable alternatives, not mistakes). */
  acceptable_alternatives: z.array(z.string().max(300)).max(6),
  /** The learner's whole text with only the errors fixed (meaning and level preserved). */
  corrected_version: z.string().max(6000),
  /** A slightly more natural A2–B1 version. */
  natural_version: z.string().max(6000),
  practice_recommendation: z.string().max(800),
  next_exercise: z.string().max(800),
});
export type Feedback = z.infer<typeof feedbackSchema>;

const norm = (s: string) => s.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, " ").trim();

/**
 * Extra checks the schema can't express:
 * - drop "errors" whose original text is not in the learner's work (hallucinated quotes),
 * - drop "errors" where the correction is identical to the original (not a real mistake),
 * - drop pronunciation errors unless the caller says audio analysis was available.
 */
export function sanitizeFeedback(f: Feedback, learnerText: string, opts: { audioAnalysis?: boolean } = {}): Feedback {
  const source = norm(learnerText);
  const errors = f.errors.filter(
    (e) =>
      source.includes(norm(e.original)) &&
      norm(e.original) !== norm(e.corrected) &&
      (opts.audioAnalysis || e.category !== "pronunciation"),
  );
  return { ...f, errors };
}

/** Trim an API result to the saved limits, then validate. Returns null if it can't be made valid. */
export function finalizeFeedback(raw: unknown, learnerText: string): Feedback | null {
  const loose = feedbackOutputSchema.safeParse(raw);
  if (!loose.success) return null;
  const r = loose.data;
  const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
  const trimmed = {
    overall_feedback: cut(r.overall_feedback, 2000),
    strengths: r.strengths.slice(0, 6).map((x) => cut(x, 300)),
    errors: r.errors.filter((e) => e.original.trim() && e.corrected.trim()).slice(0, 15),
    acceptable_alternatives: r.acceptable_alternatives.slice(0, 6).map((x) => cut(x, 300)),
    corrected_version: cut(r.corrected_version, 6000),
    natural_version: cut(r.natural_version, 6000),
    practice_recommendation: cut(r.practice_recommendation, 800),
    next_exercise: cut(r.next_exercise, 800),
  };
  const strict = feedbackSchema.safeParse(trimmed);
  if (!strict.success || !strict.data.overall_feedback.trim()) return null;
  return sanitizeFeedback(strict.data, learnerText);
}
