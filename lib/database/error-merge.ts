import type { Mistake } from "@/lib/tutor/review";
import type { Skill } from "@/lib/curriculum/types";
import type { ErrorRecord } from "./types";

export const errorKey = (category: string, original: string) => `${category}|${original.toLowerCase().replace(/\s+/g, " ").trim()}`;

/**
 * Merge newly saved mistakes into existing records: a repeat of the same mistake increments
 * its count (and re-opens it if it was mastered); new mistakes become new records.
 */
export function mergeErrors(existing: ErrorRecord[], mistakes: Mistake[], nextExercise: string, day: number, skill: Skill, submissionId: string | null, now: string, newId: () => string) {
  const byKey = new Map(existing.map((e) => [errorKey(e.category, e.original), e]));
  const updated: ErrorRecord[] = [];
  const created: ErrorRecord[] = [];
  for (const e of mistakes) {
    const hit = byKey.get(errorKey(e.category, e.original));
    if (hit) {
      const u = { ...hit, occurrences: hit.occurrences + 1, lastSeenAt: now, mastery: hit.mastery === "mastered" ? "improving" : hit.mastery, relatedExercise: nextExercise || hit.relatedExercise } as ErrorRecord;
      byKey.set(errorKey(e.category, e.original), u);
      updated.push(u);
    } else {
      const c: ErrorRecord = {
        id: newId(),
        skill,
        category: e.category,
        original: e.original,
        corrected: e.corrected,
        explanation: e.explanation,
        occurrences: 1,
        relatedExercise: nextExercise || null,
        mastery: "open",
        day,
        submissionId,
        createdAt: now,
        lastSeenAt: now,
      };
      byKey.set(errorKey(e.category, e.original), c);
      created.push(c);
    }
  }
  return { updated, created };
}
