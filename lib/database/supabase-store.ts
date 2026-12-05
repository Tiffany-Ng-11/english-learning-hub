import type { SupabaseClient } from "@supabase/supabase-js";
import type { CefrLevel, LearnerProfile, LearnerStore, ProgressRow, StudySession } from "./types";

/** Account mode: data lives in Supabase, protected by row-level security (owner-only). */
export class SupabaseStore implements LearnerStore {
  readonly mode = "supabase" as const;
  constructor(private sb: SupabaseClient, private userId: string) {}

  async getProfile(): Promise<LearnerProfile | null> {
    const [{ data: p, error }, { data: u }] = await Promise.all([
      this.sb.from("learner_profiles").select("*").eq("user_id", this.userId).maybeSingle(),
      this.sb.from("users").select("timezone").eq("id", this.userId).maybeSingle(),
    ]);
    if (error) throw error;
    if (!p) return null;
    return {
      displayName: p.display_name ?? "",
      startingLevel: p.starting_cefr_level as CefrLevel,
      currentLevel: p.current_level as CefrLevel,
      dailyMinutes: p.daily_study_minutes,
      learningGoal: p.learning_goal ?? "",
      startDate: p.start_date,
      timezone: u?.timezone ?? "Asia/Ho_Chi_Minh",
    };
  }

  async saveProfile(profile: LearnerProfile) {
    const { error } = await this.sb.from("learner_profiles").upsert({
      user_id: this.userId,
      display_name: profile.displayName,
      starting_cefr_level: profile.startingLevel,
      current_level: profile.currentLevel,
      daily_study_minutes: profile.dailyMinutes,
      learning_goal: profile.learningGoal,
      start_date: profile.startDate,
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;
    const { error: e2 } = await this.sb.from("users").update({ timezone: profile.timezone }).eq("id", this.userId);
    if (e2) throw e2;
  }

  async listProgress(): Promise<ProgressRow[]> {
    const { data, error } = await this.sb
      .from("lesson_progress")
      .select("lesson_id, skill, status, completed_at")
      .eq("user_id", this.userId);
    if (error) throw error;
    return (data ?? []).map((r) => ({
      day: r.lesson_id,
      item: r.skill,
      completed: r.status === "completed",
      completedAt: r.completed_at,
    }));
  }

  async setItem(day: number, item: ProgressRow["item"], completed: boolean): Promise<ProgressRow> {
    const completedAt = completed ? new Date().toISOString() : null;
    const { error } = await this.sb.from("lesson_progress").upsert(
      {
        user_id: this.userId,
        lesson_id: day,
        skill: item,
        status: completed ? "completed" : "not_started",
        completed_at: completedAt,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,lesson_id,skill" },
    );
    if (error) throw error;
    return { day, item, completed, completedAt };
  }

  async listSessions(): Promise<StudySession[]> {
    const { data, error } = await this.sb
      .from("study_sessions")
      .select("lesson_id, started_at, completed_at, total_minutes")
      .eq("user_id", this.userId)
      .order("started_at", { ascending: true });
    if (error) throw error;
    return (data ?? []).map((s) => ({
      day: s.lesson_id,
      startedAt: s.started_at,
      completedAt: s.completed_at,
      totalMinutes: Number(s.total_minutes),
    }));
  }

  async logStudyTime(day: number, seconds: number) {
    if (seconds < 5) return null;
    const now = new Date();
    const row = {
      user_id: this.userId,
      lesson_id: day,
      started_at: new Date(now.getTime() - seconds * 1000).toISOString(),
      completed_at: now.toISOString(),
      total_minutes: Math.round((seconds / 60) * 100) / 100,
    };
    const { error } = await this.sb.from("study_sessions").insert(row);
    if (error) throw error;
    return { day, startedAt: row.started_at, completedAt: row.completed_at, totalMinutes: row.total_minutes };
  }
}
