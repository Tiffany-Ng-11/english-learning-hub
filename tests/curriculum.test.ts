import { describe, expect, it } from "vitest";
import { buildLesson, classifyClause, dayForDate, getAllLessons, getLesson, TOTAL_DAYS } from "@/lib/curriculum/build";
import { RAW_DAYS } from "@/data/curriculum/days";
import { WEEKS } from "@/data/curriculum/weeks";
import { RESOURCES } from "@/data/resources/library";
import { SKILLS } from "@/lib/curriculum/types";
import { LESSON_DETAILS } from "@/data/curriculum/details";

describe("curriculum data", () => {
  it("has exactly 182 days and 26 weeks", () => {
    expect(RAW_DAYS).toHaveLength(TOTAL_DAYS);
    expect(WEEKS).toHaveLength(26);
    expect(getAllLessons()).toHaveLength(TOTAL_DAYS);
  });

  it("keeps the blueprint order (spot checks)", () => {
    expect(getLesson(1)!.title).toBe("Introducing yourself");
    expect(getLesson(28)!.title).toBe("Month 1 assessment");
    expect(getLesson(91)!.title).toBe("Month 3 assessment");
    expect(getLesson(119)!.title).toBe("Month 4 assessment");
    expect(getLesson(182)!.title).toBe("Final review and next roadmap");
  });

  it("maps weeks to the right months", () => {
    expect(getLesson(91)!.month).toBe(3); // week 13
    expect(getLesson(92)!.month).toBe(4); // week 14
    expect(getLesson(147)!.month).toBe(5); // week 21
    expect(getLesson(148)!.month).toBe(6); // week 22
  });

  it("every lesson has an objective, four skills with tasks and resources, and a completion condition", () => {
    for (const l of getAllLessons()) {
      expect(l.objective.length).toBeGreaterThan(10);
      expect(l.completionCondition).toBeTruthy();
      for (const s of SKILLS) {
        expect(l.activities[s].task.length, `day ${l.day} ${s}`).toBeGreaterThan(5);
        expect(l.activities[s].resourceIds.length, `day ${l.day} ${s}`).toBeGreaterThan(0);
      }
    }
  });

  it("every blueprint clause appears in some activity (nothing dropped)", () => {
    for (const l of getAllLessons()) {
      const all = SKILLS.map((s) => l.activities[s].task.toLowerCase()).join(" ");
      for (const clause of l.blueprintTask.replace(/\.$/, "").split(";")) {
        expect(all, `day ${l.day}`).toContain(clause.trim().toLowerCase());
      }
    }
  });

  it("Sundays are review days and assessments are flagged", () => {
    expect(getLesson(7)!.isReviewDay).toBe(true);
    expect(getLesson(8)!.isReviewDay).toBe(false);
    for (const d of [28, 56, 88, 89, 90, 91, 119, 176, 177, 178, 179]) expect(getLesson(d)!.isAssessment, `day ${d}`).toBe(true);
  });

  it("review items follow the 1-3-7-14-30 day rule", () => {
    expect(getLesson(1)!.reviewFromDays).toEqual([]);
    expect(getLesson(31)!.reviewFromDays).toEqual([30, 28, 24, 17, 1]);
  });

  it("Week 1 has full detail", () => {
    for (let d = 1; d <= 7; d++) expect(LESSON_DETAILS[d], `day ${d}`).toBeDefined();
  });
});

describe("classifyClause", () => {
  it.each([
    ["Listen to a self-introduction", "listening"],
    ["identify hobbies in a conversation", "listening"],
    ["Read a short profile", "reading"],
    ["Identify subject, greeting, body, and closing", "reading"],
    ["Write 80 words about yourself", "writing"],
    ["prepare meeting notes", "writing"],
    ["introduce yourself in 1 minute", "speaking"],
    ["answer comprehension questions", "reading"],
  ])("%s → %s", (clause, skill) => {
    expect(classifyClause(clause)).toBe(skill);
  });
});

describe("dayForDate", () => {
  it("counts from the start date", () => {
    expect(dayForDate("2026-12-07", "2026-12-07")).toBe(1);
    expect(dayForDate("2026-12-07", "2026-12-13")).toBe(7);
    expect(dayForDate("2026-12-07", "2026-12-06")).toBe(0);
    expect(dayForDate("2026-01-01", "2027-12-31")).toBe(182);
  });
  it("rejects invalid days", () => {
    expect(getLesson(0)).toBeNull();
    expect(getLesson(183)).toBeNull();
    expect(() => buildLesson(1.5)).toThrow();
  });
});

describe("resource library", () => {
  it("uses https URLs, unique ids, valid alternatives, and never claims verification it didn't do", () => {
    const ids = new Set(RESOURCES.map((r) => r.id));
    expect(ids.size).toBe(RESOURCES.length);
    for (const r of RESOURCES) {
      expect(r.url).toMatch(/^https:\/\//);
      if (r.alternativeId) expect(ids.has(r.alternativeId)).toBe(true);
      if (r.availabilityStatus === "available") expect(r.lastCheckedAt).not.toBeNull();
    }
  });
  it("every resource referenced by a lesson exists", () => {
    const ids = new Set(RESOURCES.map((r) => r.id));
    for (const l of getAllLessons()) for (const s of SKILLS) for (const id of l.activities[s].resourceIds) expect(ids.has(id), id).toBe(true);
  });
});
