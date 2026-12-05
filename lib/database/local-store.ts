import type { LearnerProfile, LearnerStore, ProgressRow, StudySession } from "./types";

const KEY = "elh:v1";

interface LocalData {
  profile: LearnerProfile | null;
  progress: ProgressRow[];
  sessions: StudySession[];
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
}
