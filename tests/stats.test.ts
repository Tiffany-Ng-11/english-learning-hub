import { describe, expect, it } from "vitest";
import { dayCompletion, studyStreak, totalMinutes, unfinishedBefore, weeklySummary, localDate } from "@/lib/progress/stats";
import { segmentAt, LESSON_SECONDS, formatClock } from "@/lib/curriculum/timer";
import type { ProgressRow, StudySession } from "@/lib/database/types";
import { CHECKLIST_ITEMS } from "@/lib/curriculum/types";

const TZ = "Asia/Ho_Chi_Minh";
const at = (ymd: string) => `${ymd}T03:00:00Z`; // 10:00 in Vietnam
const full = (day: number, ymd: string): ProgressRow[] => CHECKLIST_ITEMS.map((item) => ({ day, item, completed: true, completedAt: at(ymd) }));

describe("progress stats", () => {
  it("computes completion percentage", () => {
    const rows: ProgressRow[] = [
      { day: 1, item: "listening", completed: true, completedAt: at("2026-12-07") },
      { day: 1, item: "speaking", completed: false, completedAt: null },
    ];
    expect(dayCompletion(rows, 1)).toBe(20);
    expect(dayCompletion(full(2, "2026-12-08"), 2)).toBe(100);
  });

  it("counts a streak ending today or yesterday", () => {
    const rows = [...full(1, "2026-12-07"), ...full(2, "2026-12-08"), ...full(3, "2026-12-09")];
    expect(studyStreak(rows, "2026-12-09", TZ)).toBe(3);
    expect(studyStreak(rows, "2026-12-10", TZ)).toBe(3); // today not done yet
    expect(studyStreak(rows, "2026-12-11", TZ)).toBe(0);
  });

  it("uses the learner's timezone for dates", () => {
    // 2026-12-07 18:00 UTC is already 2026-12-08 01:00 in Vietnam
    expect(localDate("2026-12-07T18:00:00Z", TZ)).toBe("2026-12-08");
  });

  it("sums minutes and builds a weekly summary", () => {
    const sessions: StudySession[] = [
      { day: 1, startedAt: at("2026-12-01"), completedAt: at("2026-12-01"), totalMinutes: 45 },
      { day: 2, startedAt: at("2026-12-08"), completedAt: at("2026-12-08"), totalMinutes: 30.4 },
    ];
    expect(totalMinutes(sessions)).toBe(75);
    const rows = [...full(1, "2026-12-01"), ...full(2, "2026-12-08")];
    const w = weeklySummary(rows, sessions, "2026-12-09", TZ);
    expect(w).toEqual({ activeDays: 1, minutes: 30, itemsCompleted: 5, lessonsCompleted: 1 });
  });

  it("lists unfinished earlier days", () => {
    expect(unfinishedBefore(full(1, "2026-12-07"), 4)).toEqual([2, 3]);
  });
});

describe("timer", () => {
  it("is 45 minutes split into blocks", () => {
    expect(LESSON_SECONDS).toBe(45 * 60);
    expect(segmentAt(0)?.item).toBe("listening");
    expect(segmentAt(10 * 60)?.item).toBe("speaking");
    expect(segmentAt(41 * 60)?.item).toBe("review");
    expect(segmentAt(45 * 60)).toBeNull();
    expect(formatClock(125)).toBe("02:05");
  });
});
