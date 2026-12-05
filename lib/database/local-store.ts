import type { ErrorMastery, ErrorRecord, LearnerProfile, LearnerStore, NewSubmission, ProgressRow, StudySession, Submission, VocabEntry, VocabMastery } from "./types";
import { tutorReviewSchema, type Mistake, type TutorReview } from "@/lib/tutor/review";
import type { Skill } from "@/lib/curriculum/types";
import { mergeErrors } from "./error-merge";
import { getAudio, putAudio } from "./audio-db";

const KEY = "elh:v1";

interface LocalData {
  profile: LearnerProfile | null;
  progress: ProgressRow[];
  sessions: StudySession[];
  submissions?: Submission[];
  errors?: ErrorRecord[];
  vocab?: VocabEntry[];
}

/** Trial mode: everything is stored in this browser's localStorage only. */
export class LocalStore implements LearnerStore {
  readonly mode = "local" as const;

  private read(): LocalData {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw) as LocalData;
    } catch {
      /* corrupted storage → start fresh */
    }
    return { profile: null, progress: [], sessions: [] };
  }

  private write(d: LocalData) {
    localStorage.setItem(KEY, JSON.stringify(d));
  }

  async getProfile() {
    return this.read().profile;
  }

  async saveProfile(profile: LearnerProfile) {
    const d = this.read();
    d.profile = profile;
    this.write(d);
  }

  async listProgress() {
    return this.read().progress;
  }

  async setItem(day: number, item: ProgressRow["item"], completed: boolean) {
    const d = this.read();
    const row: ProgressRow = { day, item, completed, completedAt: completed ? new Date().toISOString() : null };
    d.progress = d.progress.filter((p) => !(p.day === day && p.item === item)).concat(row);
    this.write(d);
    return row;
  }

  async listSessions() {
    return this.read().sessions;
  }

  async logStudyTime(day: number, seconds: number) {
    if (seconds < 5) return null;
    const d = this.read();
    const now = new Date();
    const s: StudySession = {
      day,
      startedAt: new Date(now.getTime() - seconds * 1000).toISOString(),
      completedAt: now.toISOString(),
      totalMinutes: Math.round((seconds / 60) * 100) / 100,
    };
    d.sessions.push(s);
    this.write(d);
    return s;
  }

  async saveSubmission(n: NewSubmission): Promise<Submission> {
    const id = crypto.randomUUID();
    let audioPath: string | null = null;
    if (n.audio) {
      audioPath = `local/${n.day}/${id}`;
      await putAudio(audioPath, n.audio);
    }
    const sub: Submission = {
      id,
      day: n.day,
      skill: n.skill,
      originalContent: n.originalContent ?? null,
      transcript: n.transcript ?? null,
      audioPath,
      score: n.score ?? null,
      createdAt: new Date().toISOString(),
      status: "submitted",
    };
    const d = this.read();
    d.submissions = (d.submissions ?? []).concat(sub);
    this.write(d);
    return sub;
  }

  async listSubmissions(day: number) {
    return (this.read().submissions ?? []).filter((s) => s.day === day).map((s) => ({ ...s, status: s.status ?? (s.review ? "reviewed" : "submitted") }));
  }

  async audioUrl(audioPath: string) {
    const blob = await getAudio(audioPath);
    return blob ? URL.createObjectURL(blob) : null;
  }

  async setTranscript(submissionId: string, transcript: string) {
    const d = this.read();
    d.submissions = (d.submissions ?? []).map((s) => (s.id === submissionId && s.status !== "reviewed" ? { ...s, transcript } : s));
    this.write(d);
  }

  async saveTutorReview(submissionId: string, review: TutorReview) {
    const valid = tutorReviewSchema.parse(review);
    const reviewedAt = new Date().toISOString();
    const d = this.read();
    // Only the review fields change; originalContent / transcript / audio stay as submitted.
    d.submissions = (d.submissions ?? []).map((s) => (s.id === submissionId ? { ...s, review: valid, status: "reviewed" as const, reviewedAt } : s));
    this.write(d);
    return reviewedAt;
  }

  async recordErrors(day: number, skill: Skill, submissionId: string, mistakes: Mistake[], nextExercise: string) {
    const d = this.read();
    const existing = d.errors ?? [];
    const { updated, created } = mergeErrors(existing, mistakes, nextExercise, day, skill, submissionId, new Date().toISOString(), () => crypto.randomUUID());
    const upd = new Map(updated.map((u) => [u.id, u]));
    d.errors = existing.map((e) => upd.get(e.id) ?? e).concat(created);
    this.write(d);
  }

  async listErrors() {
    return (this.read().errors ?? []).map((e) => ({ ...e, submissionId: e.submissionId ?? null }));
  }

  async setErrorMastery(id: string, mastery: ErrorMastery) {
    const d = this.read();
    d.errors = (d.errors ?? []).map((e) => (e.id === id ? { ...e, mastery } : e));
    this.write(d);
  }

  async listVocab() {
    return this.read().vocab ?? [];
  }

  async saveVocab(v: Omit<VocabEntry, "id" | "learnedAt" | "mastery">) {
    const d = this.read();
    const list = d.vocab ?? [];
    const found = list.find((x) => x.word.toLowerCase() === v.word.toLowerCase());
    const entry: VocabEntry = found ? { ...found, ...v } : { ...v, id: crypto.randomUUID(), learnedAt: new Date().toISOString().slice(0, 10), mastery: "new" };
    d.vocab = found ? list.map((x) => (x.id === found.id ? entry : x)) : list.concat(entry);
    this.write(d);
    return entry;
  }

  async setVocabMastery(id: string, mastery: VocabMastery) {
    const d = this.read();
    d.vocab = (d.vocab ?? []).map((x) => (x.id === id ? { ...x, mastery } : x));
    this.write(d);
  }
}
