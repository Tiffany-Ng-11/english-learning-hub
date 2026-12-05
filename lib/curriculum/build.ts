import { RAW_DAYS } from "@/data/curriculum/days";
import { WEEKS, WEEKDAY_PURPOSES } from "@/data/curriculum/weeks";
import { LESSON_DETAILS } from "@/data/curriculum/details";
import { SKILLS, type Activity, type Lesson, type Skill } from "./types";

export const TOTAL_DAYS = 182;
export const REVIEW_INTERVALS = [1, 3, 7, 14, 30] as const;

/**
 * Classify one clause of a blueprint task into a skill.
 * Exported for tests. Order of checks matters.
 */
export function classifyClause(clause: string): Skill {
  const c = clause.toLowerCase().trim();
  if (/^(write|prepare)\b/.test(c) || c.includes("in writing") || c.startsWith("summarize it in writing")) return "writing";
  if (/^read\b/.test(c) || c.includes("subject, greeting") || c.includes("comprehension questions") || c.includes("facts and examples")) return "reading";
  if (c.includes("listen") || c.includes("listening") || c.startsWith("take notes")) return "listening";
  if (/^(understand|identify)\b/.test(c) && /(conversation|announcement|discussion|instruction|narrative|question|update|feedback|term|opinion|hobbies|activities|main idea|needs|key facts|decisions)/.test(c)) {
    if (c.includes("feedback") || c.includes("advertising terms")) return "reading";
    return "listening";
  }
  return "speaking";
}

function splitTask(task: string): string[] {
  return task
    .replace(/\.$/, "")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

type DayKind = "normal" | "review" | "assessment";

function suggestedTask(skill: Skill, topic: string, kind: DayKind): string {
  const t = topic.toLowerCase();
  if (kind === "assessment") {
    return {
      listening: `Warm-up: listen to one short audio from earlier this month and note the main idea (no transcript)`,
      speaking: `Warm-up: say 5 sentences about your progress this month and record them`,
      reading: `Warm-up: re-read one text from earlier this month and underline 5 useful phrases`,
      writing: `After the assessment, write 3–5 sentences: what went well, what was difficult, and one thing to practice next`,
    }[skill];
  }
  if (kind === "review") {
    return {
      listening: `Re-listen to one listening activity from this week and answer the questions again without the transcript`,
      speaking: `Record a 1–2 minute summary of what you learned this week`,
      reading: `Re-read one text from this week and note 5 useful phrases`,
      writing: `Write 5 sentences using this week's key expressions, then check them against your error list`,
    }[skill];
  }
  return {
    listening: `Find a short listening on "${t}" in the resource library; listen once for the main idea and once for details`,
    speaking: `Say 5–8 sentences aloud about "${t}" and record yourself`,
    reading: `Read a short text about "${t}" and note the main idea and 3 details`,
    writing: `Write 5–8 sentences about "${t}" using today's expressions`,
  }[skill];
}

function resourcesFor(skill: Skill, month: number, topic: string): string[] {
  const t = topic.toLowerCase();
  switch (skill) {
    case "listening":
      if (t.includes("news")) return ["voa-le", "news-in-levels"];
      if (t.includes("accent")) return ["elllo", "bbc-le"];
      if (month <= 2) return ["elllo", "bc-listening"];
      if (month === 4) return ["bbc-le", "voa-le"];
      return ["bc-listening", "bbc-le"];
    case "reading":
      if (t.includes("news") || month === 4) return ["news-in-levels", "voa-le"];
      return ["bc-reading", "voa-le"];
    case "speaking":
      return ["cambridge-dict", "youglish", "bbc-pron"];
    case "writing":
      return ["bc-writing", "write-improve"];
  }
}

const FEEDBACK_CRITERIA: Record<Skill, string[]> = {
  listening: ["Main idea identified", "Key details identified", "Number of replays needed"],
  speaking: ["Task completed (answered the prompt)", "Clear, understandable sentences", "Grammar & vocabulary", "Spoke without reading a script (when asked)"],
  reading: ["Main idea understood", "Details found correctly", "New words understood from context"],
  writing: ["Task completed & word count met", "Grammar accuracy", "Clear sentences & organization", "Revised mistakes after feedback"],
};

export function buildLesson(day: number): Lesson {
  if (!Number.isInteger(day) || day < 1 || day > TOTAL_DAYS) throw new Error(`Invalid day ${day}`);
  const [topic, task] = RAW_DAYS[day - 1];
  const week = Math.ceil(day / 7);
  const weekDef = WEEKS[week - 1];
  const weekday = ((day - 1) % 7) + 1;
  const isReviewDay = weekday === 7;
  const isAssessment = /assessment/i.test(topic) || (/\btest\b/i.test(task) && isReviewDay);
  const kind: DayKind = /assessment|simulation/i.test(topic)
    ? "assessment"
    : isReviewDay || /review/i.test(topic)
      ? "review"
      : "normal";

  const grouped: Partial<Record<Skill, string[]>> = {};
  for (const clause of splitTask(task)) {
    const skill = classifyClause(clause);
    (grouped[skill] ??= []).push(capitalize(clause));
  }

  const activities = Object.fromEntries(
    SKILLS.map((skill): [Skill, Activity] => {
      const fromBlueprint = grouped[skill];
      return [
        skill,
        {
          skill,
          minutes: 10,
          task: fromBlueprint ? fromBlueprint.join(". ") + "." : capitalize(suggestedTask(skill, topic, kind)) + ".",
          source: fromBlueprint ? "blueprint" : "suggested",
          resourceIds: resourcesFor(skill, weekDef.month, topic),
        },
      ];
    }),
  ) as Record<Skill, Activity>;

  const reviewFromDays = REVIEW_INTERVALS.map((i) => day - i).filter((d) => d >= 1);
  const detail = LESSON_DETAILS[day];

  return {
    day,
    week,
    month: weekDef.month,
    weekday,
    weekdayPurpose: WEEKDAY_PURPOSES[weekday - 1].purpose,
    title: topic,
    weekTitle: weekDef.title,
    objective: detail?.objective ?? `Use simple, clear English to handle the topic "${topic}" across listening, speaking, reading, and writing.`,
    situation: detail?.situation ?? `Week ${week} – ${weekDef.title}: ${WEEKDAY_PURPOSES[weekday - 1].purpose.toLowerCase()}.`,
    isReviewDay,
    isAssessment,
    blueprintTask: task,
    activities,
    reviewTask:
      reviewFromDays.length > 0
        ? `Review vocabulary and mistakes from day ${reviewFromDays.join(", ")}.`
        : "Review today's new vocabulary aloud and write one example sentence for each item.",
    reviewFromDays,
    completionCondition: "All five checklist items are ticked (Listening, Speaking, Reading, Writing, Vocabulary & Review).",
    feedbackCriteria: FEEDBACK_CRITERIA,
    detail,
  };
}

let cache: Lesson[] | null = null;
export function getAllLessons(): Lesson[] {
  if (!cache) cache = Array.from({ length: TOTAL_DAYS }, (_, i) => buildLesson(i + 1));
  return cache;
}

export function getLesson(day: number): Lesson | null {
  if (!Number.isInteger(day) || day < 1 || day > TOTAL_DAYS) return null;
  return getAllLessons()[day - 1];
}

/**
 * Curriculum day for a calendar date, given the learner's start date (both "YYYY-MM-DD", local).
 * Returns 0 before the start date and caps at TOTAL_DAYS.
 */
export function dayForDate(startDate: string, today: string): number {
  const ms = Date.parse(today + "T00:00:00Z") - Date.parse(startDate + "T00:00:00Z");
  if (Number.isNaN(ms)) return 1;
  const d = Math.floor(ms / 86_400_000) + 1;
  if (d < 1) return 0;
  return Math.min(d, TOTAL_DAYS);
}
