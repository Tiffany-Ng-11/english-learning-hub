import type { Feedback } from "@/lib/ai/feedback-schema";
import type { Skill } from "@/lib/curriculum/types";
import type { ErrorRecord } from "./types";

export const errorKey = (category: string, original: string) => `${category}|${original.toLowerCase().replace(/\s+/g, " ").trim()}`;

/**
 * Merge new AI-found errors into existing records: a repeat of the same mistake increments
 * its count (and re-opens it if it was mastered); new mistakes become new records.
 */
export function mergeErrors(existing: ErrorRecord[], feedback: Feedback, day: number, skill: Skill, now: string, newId: () => string) {
  const byKey = new Map(existing.map((e) => [errorKey(e.category, e.original), e]));
  const updated: ErrorRecord[] = [];
  const created: ErrorRecord[] = [];
  for (const e of feedback.errors) {
    const hit = byKey.get(errorKey(e.category, e.original));
    if (hit) {
      const u = { ...hit, occurrences: hit.occurrences + 1, lastSeenAt: now, mastery: hit.mastery === "mastered" ? "improving" : hit.mastery, relatedExercise: feedback.next_exercise || hit.relatedExercise } as ErrorRecord;
      byKey.set(errorKey(e.category, e.original), u);
      updated.push(u);
    } else {
      const c: ErrorRecord = {
        id: newId(),
        skill,
        category: e.category,
        original: e.original,
        corrected: e.corrected,
        explanation: e.explanation_vi,
        occurrences: 1,
        relatedExercise: feedback.next_exercise || null,
        mastery: "open",
        day,
        createdAt: now,
        lastSeenAt: now,
      };
      byKey.set(errorKey(e.category, e.original), c);
      created.push(c);
    }
  }
  return { updated, created };
}
