import type { ChecklistItem, Skill } from "@/lib/curriculum/types";

export const CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];

export interface LearnerProfile {
  displayName: string;
  startingLevel: CefrLevel;
  currentLevel: CefrLevel;
  dailyMinutes: number;
  learningGoal: string;
  /** YYYY-MM-DD – Day 1 of the curriculum */
  startDate: string;
  timezone: string;
}

export interface ProgressRow {
  day: number;
  item: ChecklistItem;
  completed: boolean;
  /** ISO timestamp */
  completedAt: string | null;
}

export interface StudySession {
  day: number;
  startedAt: string;
  completedAt: string;
  totalMinutes: number;
}

export interface Submission {
  id: string;
  day: number;
  skill: Skill;
  /** Writing text, or JSON of quiz answers for listening/reading */
  originalContent: string | null;
  /** Speech-to-text transcript (speaking) */
  transcript: string | null;
  /** Storage key of the audio recording (speaking) */
  audioPath: string | null;
  /** 0–100 (listening/reading quiz score) */
  score: number | null;
  createdAt: string;
}

export interface NewSubmission {
  day: number;
  skill: Skill;
  originalContent?: string | null;
  transcript?: string | null;
  audio?: Blob | null;
  score?: number | null;
}

export interface LearnerStore {
  readonly mode: "local" | "supabase";
  getProfile(): Promise<LearnerProfile | null>;
  saveProfile(profile: LearnerProfile): Promise<void>;
  listProgress(): Promise<ProgressRow[]>;
  setItem(day: number, item: ChecklistItem, completed: boolean): Promise<ProgressRow>;
  listSessions(): Promise<StudySession[]>;
  logStudyTime(day: number, seconds: number): Promise<StudySession | null>;
  saveSubmission(s: NewSubmission): Promise<Submission>;
  listSubmissions(day: number): Promise<Submission[]>;
  /** A playable URL for a stored recording (caller revokes object URLs when done). */
  audioUrl(audioPath: string): Promise<string | null>;
}
