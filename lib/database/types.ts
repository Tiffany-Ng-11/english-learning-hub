import type { ChecklistItem, Skill } from "@/lib/curriculum/types";
import type { ErrorCategory, Mistake, TutorReview } from "@/lib/tutor/review";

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
  /** submitted = original saved; reviewed = Claude Chat feedback saved */
  status: SubmissionStatus;
  /** Saved from Claude Chat by the learner. The original above is never changed. */
  review?: TutorReview | null;
  reviewedAt?: string | null;
}

export type SubmissionStatus = "submitted" | "reviewed";

export type ErrorMastery = "open" | "improving" | "mastered";

export interface ErrorRecord {
  id: string;
  skill: Skill;
  category: ErrorCategory;
  original: string;
  corrected: string;
  explanation: string;
  occurrences: number;
  relatedExercise: string | null;
  mastery: ErrorMastery;
  day: number | null;
  /** The submission this mistake was first found in */
  submissionId: string | null;
  createdAt: string;
  lastSeenAt: string;
}

export type VocabMastery = "new" | "learning" | "familiar" | "mastered";

export interface VocabEntry {
  id: string;
  word: string;
  meaningVi: string;
  definition: string;
  partOfSpeech: string;
  example: string;
  collocations: string[];
  topic: string;
  day: number | null;
  learnedAt: string;
  mastery: VocabMastery;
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
  /** Adds a transcript to a saved recording (allowed until feedback is saved). */
  setTranscript(submissionId: string, transcript: string): Promise<void>;
  /** Saves the corrected version, tutor feedback and notes the learner copied back from Claude Chat. */
  saveTutorReview(submissionId: string, review: TutorReview): Promise<string>;
  /** Adds mistakes; an identical mistake already on record increases its occurrence count. */
  recordErrors(day: number, skill: Skill, submissionId: string, mistakes: Mistake[], nextExercise: string): Promise<void>;
  listErrors(): Promise<ErrorRecord[]>;
  setErrorMastery(id: string, mastery: ErrorMastery): Promise<void>;
  listVocab(): Promise<VocabEntry[]>;
  /** Insert or update by word (case-insensitive). */
  saveVocab(v: Omit<VocabEntry, "id" | "learnedAt" | "mastery">): Promise<VocabEntry>;
  setVocabMastery(id: string, mastery: VocabMastery): Promise<void>;
}
