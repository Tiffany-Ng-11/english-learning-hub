export const SKILLS = ["listening", "speaking", "reading", "writing"] as const;
export type Skill = (typeof SKILLS)[number];
/** Checklist items: four skills + 5-minute vocabulary & review block. */
export const CHECKLIST_ITEMS = [...SKILLS, "review"] as const;
export type ChecklistItem = (typeof CHECKLIST_ITEMS)[number];

export const SKILL_MINUTES: Record<ChecklistItem, number> = {
  listening: 10,
  speaking: 10,
  reading: 10,
  writing: 10,
  review: 5,
};

export const SKILL_LABEL_VI: Record<ChecklistItem, string> = {
  listening: "Nghe",
  speaking: "Nói",
  reading: "Đọc",
  writing: "Viết",
  review: "Từ vựng & ôn tập",
};

export type AvailabilityStatus = "unverified" | "available" | "unavailable" | "replaced";

export interface Resource {
  id: string;
  title: string;
  provider: string;
  url: string;
  skills: Array<Skill | "grammar" | "vocabulary">;
  /** Suggested level. "(estimated)" means not confirmed by the provider. */
  cefrLevel: string;
  tags: string[];
  estimatedMinutes: number;
  /** ISO date of the last real link check, or null if never checked. */
  lastCheckedAt: string | null;
  availabilityStatus: AvailabilityStatus;
  alternativeId?: string;
}

export interface Question {
  question: string;
  options?: string[];
  answer: string;
  type?: "main-idea" | "detail" | "inference";
}

export interface VocabItem {
  phrase: string;
  meaningVi: string;
  definition: string;
  partOfSpeech: string;
  example: string;
  collocations?: string[];
}

export interface GrammarPoint {
  title: string;
  structure: string;
  explanationVi: string;
  examples: string[];
  commonMistakes: { wrong: string; right: string }[];
}

/** Hand-written lesson content. Available for a growing subset of days. */
export interface LessonDetail {
  objective: string;
  situation: string;
  listening?: {
    title: string;
    script: { speaker: string; text: string }[];
    questions: Question[];
  };
  speaking: { prompts: string[]; prepSeconds: number; targetSeconds: number; usefulPhrases?: string[] };
  reading?: { title: string; text: string; questions: Question[] };
  writing: { prompt: string; minWords: number; maxWords?: number; checklist: string[] };
  vocabulary: VocabItem[];
  grammar?: GrammarPoint;
}

export interface Activity {
  skill: Skill;
  minutes: number;
  task: string;
  /** "blueprint" = taken from the approved curriculum; "suggested" = filled in by the app to keep 4 skills. */
  source: "blueprint" | "suggested";
  resourceIds: string[];
}

export interface Lesson {
  day: number;
  week: number;
  month: number;
  /** 1 = Monday … 7 = Sunday within the curriculum week */
  weekday: number;
  weekdayPurpose: string;
  title: string;
  weekTitle: string;
  objective: string;
  situation: string;
  isReviewDay: boolean;
  isAssessment: boolean;
  blueprintTask: string;
  activities: Record<Skill, Activity>;
  reviewTask: string;
  /** Earlier days to revisit today (spaced intervals 1, 3, 7, 14, 30). */
  reviewFromDays: number[];
  completionCondition: string;
  feedbackCriteria: Record<Skill, string[]>;
  detail?: LessonDetail;
}
