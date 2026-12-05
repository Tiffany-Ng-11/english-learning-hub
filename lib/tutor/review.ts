import { z } from "zod";

/**
 * Feedback from Claude Chat is never fetched by the app. The learner pastes it back by hand;
 * this module turns that pasted text into a reviewable form and validates what is saved.
 */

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

/**
 * Categories a learner can save from a text or transcript review. "pronunciation" is left out:
 * a transcript cannot show how something was pronounced.
 */
export const REVIEW_CATEGORIES = ERROR_CATEGORIES.filter((c) => c !== "pronunciation");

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

export const mistakeSchema = z.object({
  category: z.enum(ERROR_CATEGORIES).refine((c) => c !== "pronunciation", "Transcript không đánh giá được phát âm"),
  original: z.string().trim().min(1).max(500),
  corrected: z.string().trim().min(1).max(500),
  explanation: z.string().trim().max(600),
});
export type Mistake = z.infer<typeof mistakeSchema>;

/** What the learner saves after reviewing their work with Claude Chat. */
export const tutorReviewSchema = z.object({
  source: z.literal("claude_chat_manual"),
  correctedVersion: z.string().max(6000),
  tutorFeedback: z.string().max(8000),
  learningNotes: z.string().max(3000),
  mistakes: z.array(mistakeSchema).max(20),
  nextExercise: z.string().max(800),
});
export type TutorReview = z.infer<typeof tutorReviewSchema>;

export const emptyReview = (): TutorReview => ({ source: "claude_chat_manual", correctedVersion: "", tutorFeedback: "", learningNotes: "", mistakes: [], nextExercise: "" });

/** The JSON block the tutor prompt asks Claude to put at the end of its answer. */
const replyJsonSchema = z.object({
  overall_feedback: z.string().optional(),
  strengths: z.array(z.string()).optional(),
  errors: z
    .array(
      z.object({
        category: z.string(),
        original: z.string(),
        corrected: z.string(),
        explanation_vi: z.string().optional(),
      }),
    )
    .optional(),
  corrected_version: z.string().optional(),
  natural_version: z.string().optional(),
  practice_recommendation: z.string().optional(),
  next_exercise: z.string().optional(),
});

/** Finds a JSON object in a pasted reply: a ```json block, else the last {...} that parses. */
export function extractJsonFromReply(reply: string): unknown | null {
  const blocks = [...reply.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)].map((m) => m[1]);
  for (const b of blocks.reverse()) {
    try {
      return JSON.parse(b);
    } catch {}
  }
  const starts = [...reply.matchAll(/(^|\n)\s*\{/g)].map((m) => m.index! + m[0].indexOf("{"));
  const end = reply.lastIndexOf("}");
  for (const s of starts.reverse()) {
    if (end > s) {
      try {
        return JSON.parse(reply.slice(s, end + 1));
      } catch {}
    }
  }
  return null;
}

/** The reply without its JSON block, so the readable feedback can be saved as text. */
function readablePart(reply: string): string {
  return reply
    .replace(/```(?:json)?\s*[\s\S]*?```/gi, "")
    .trim();
}

const norm = (s: string) => s.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, " ").trim();

/**
 * Pre-fills the save form from a pasted Claude Chat reply. Everything stays editable.
 * Mistakes are kept only if the quoted words really appear in the learner's work, the
 * correction differs, and the category is one a text review can judge.
 */
export function parseClaudeReply(reply: string, learnerText: string): { review: TutorReview; foundJson: boolean; dropped: number } {
  const review = emptyReview();
  const text = readablePart(reply);
  const parsed = replyJsonSchema.safeParse(extractJsonFromReply(reply));
  if (!parsed.success) {
    review.tutorFeedback = text || reply.trim();
    return { review, foundJson: false, dropped: 0 };
  }
  const j = parsed.data;
  const source = norm(learnerText);
  const all = j.errors ?? [];
  const mistakes: Mistake[] = [];
  for (const e of all) {
    const m = mistakeSchema.safeParse({ category: e.category, original: e.original, corrected: e.corrected, explanation: e.explanation_vi ?? "" });
    if (m.success && source.includes(norm(m.data.original)) && norm(m.data.original) !== norm(m.data.corrected)) mistakes.push(m.data);
  }
  const summary = [
    j.overall_feedback,
    j.strengths?.length ? `Điểm tốt:\n${j.strengths.map((s) => `- ${s}`).join("\n")}` : "",
    j.natural_version ? `Cách nói tự nhiên hơn:\n${j.natural_version}` : "",
    j.practice_recommendation ? `Nên luyện thêm: ${j.practice_recommendation}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  review.tutorFeedback = (text || summary).slice(0, 8000);
  review.correctedVersion = (j.corrected_version ?? "").slice(0, 6000);
  review.nextExercise = (j.next_exercise ?? "").slice(0, 800);
  review.mistakes = mistakes.slice(0, 20);
  return { review, foundJson: true, dropped: all.length - review.mistakes.length };
}
