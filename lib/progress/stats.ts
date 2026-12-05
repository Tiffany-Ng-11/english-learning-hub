import { CHECKLIST_ITEMS, type ChecklistItem } from "@/lib/curriculum/types";
import type { ProgressRow, StudySession } from "@/lib/database/types";

/** YYYY-MM-DD for an instant in the learner's timezone. */
export function localDate(d: Date | string, timeZone: string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function addDays(ymd: string, n: number): string {
  const t = Date.parse(ymd + "T00:00:00Z") + n * 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}

export function completedItems(progress: ProgressRow[], day: number): Set<ChecklistItem> {
  return new Set(progress.filter((p) => p.day === day && p.completed).map((p) => p.item));
}

export function dayCompletion(progress: ProgressRow[], day: number): number {
  return Math.round((completedItems(progress, day).size / CHECKLIST_ITEMS.length) * 100);
}

export function isDayComplete(progress: ProgressRow[], day: number): boolean {
  return completedItems(progress, day).size === CHECKLIST_ITEMS.length;
}

/** Local dates on which the learner completed at least one checklist item. */
export function activeDates(progress: ProgressRow[], timeZone: string): Set<string> {
  return new Set(progress.filter((p) => p.completed && p.completedAt).map((p) => localDate(p.completedAt!, timeZone)));
}

/**
 * Consecutive days with practice, ending today (or yesterday, so the streak
 * isn't shown as broken before today's lesson is done).
 */
export function studyStreak(progress: ProgressRow[], today: string, timeZone: string): number {
  const dates = activeDates(progress, timeZone);
  let cursor = dates.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (dates.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function totalMinutes(sessions: StudySession[]): number {
  return Math.round(sessions.reduce((a, s) => a + s.totalMinutes, 0));
}

export interface WeeklySummary {
  activeDays: number;
  minutes: number;
  itemsCompleted: number;
  lessonsCompleted: number;
}

/** Summary of the 7 local days ending today. */
export function weeklySummary(progress: ProgressRow[], sessions: StudySession[], today: string, timeZone: string): WeeklySummary {
  const from = addDays(today, -6);
  const inWindow = (iso: string) => {
    const d = localDate(iso, timeZone);
    return d >= from && d <= today;
  };
  const items = progress.filter((p) => p.completed && p.completedAt && inWindow(p.completedAt));
  const days = new Set(items.map((p) => p.day));
  const lessonsCompleted = [...days].filter((d) => isDayComplete(progress, d)).length;
  return {
    activeDays: new Set(items.map((p) => localDate(p.completedAt!, timeZone))).size,
    minutes: Math.round(sessions.filter((s) => inWindow(s.completedAt)).reduce((a, s) => a + s.totalMinutes, 0)),
    itemsCompleted: items.length,
    lessonsCompleted,
  };
}

/** Earlier curriculum days that are not fully complete (to show "catch up" items). */
export function unfinishedBefore(progress: ProgressRow[], currentDay: number): number[] {
  const out: number[] = [];
  for (let d = 1; d < currentDay; d++) if (!isDayComplete(progress, d)) out.push(d);
  return out;
}
