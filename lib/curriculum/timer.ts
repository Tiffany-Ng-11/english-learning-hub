import { CHECKLIST_ITEMS, SKILL_MINUTES, type ChecklistItem } from "./types";

export const LESSON_SECONDS = CHECKLIST_ITEMS.reduce((a, i) => a + SKILL_MINUTES[i] * 60, 0);

/** Which block of the 45-minute plan the learner is in after `elapsed` seconds. */
export function segmentAt(elapsed: number): { item: ChecklistItem; remainingInSegment: number } | null {
  let t = 0;
  for (const item of CHECKLIST_ITEMS) {
    const len = SKILL_MINUTES[item] * 60;
    if (elapsed < t + len) return { item, remainingInSegment: t + len - elapsed };
    t += len;
  }
  return null;
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
