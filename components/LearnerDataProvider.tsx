"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { LocalStore } from "@/lib/database/local-store";
import { SupabaseStore } from "@/lib/database/supabase-store";
import type { LearnerProfile, LearnerStore, NewSubmission, ProgressRow, StudySession, Submission } from "@/lib/database/types";
import type { ChecklistItem } from "@/lib/curriculum/types";
import { dayForDate } from "@/lib/curriculum/build";
import { localDate } from "@/lib/progress/stats";

interface LearnerData {
  loading: boolean;
  error: string | null;
  mode: "local" | "supabase";
  email: string | null;
  profile: LearnerProfile | null;
  progress: ProgressRow[];
  sessions: StudySession[];
  /** Today's date (YYYY-MM-DD) in the learner's timezone */
  today: string;
  /** Curriculum day for today (0 = before start date) */
  currentDay: number;
  saveProfile: (p: LearnerProfile) => Promise<void>;
  setItem: (day: number, item: ChecklistItem, completed: boolean) => Promise<void>;
  logStudyTime: (day: number, seconds: number) => Promise<void>;
  signOut: () => Promise<void>;
  /** Throws on failure so the caller can show an inline error. */
  saveSubmission: (s: NewSubmission) => Promise<Submission>;
  listSubmissions: (day: number) => Promise<Submission[]>;
  audioUrl: (path: string) => Promise<string | null>;
  /** The active store (null while loading or signed out) for less common operations. */
  store: LearnerStore | null;
}

const Ctx = createContext<LearnerData | null>(null);

export const DEFAULT_TZ = "Asia/Ho_Chi_Minh";

const subscribeMinute = (cb: () => void) => {
  const id = setInterval(cb, 30_000);
  return () => clearInterval(id);
};
const currentMinute = () => Math.floor(Date.now() / 60_000);

export function LearnerDataProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<LearnerStore | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<LearnerProfile | null>(null);
  const [progress, setProgress] = useState<ProgressRow[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const sb = getBrowserSupabase();
        let s: LearnerStore = new LocalStore();
        if (sb) {
          const { data } = await sb.auth.getUser();
          if (!data.user) {
            setLoading(false);
            return; // proxy redirects signed-out users; nothing to load
          }
          setEmail(data.user.email ?? null);
          s = new SupabaseStore(sb, data.user.id);
        }
        const [p, pr, se] = await Promise.all([s.getProfile(), s.listProgress(), s.listSessions()]);
        if (cancelled) return;
        setStore(s);
        setProfile(p);
        setProgress(pr);
        setSessions(se);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const tz = profile?.timezone ?? DEFAULT_TZ;
  // "Now" is read only on the client (never during prerender) and refreshed each minute,
  // so "today" stays correct after midnight.
  const minute = useSyncExternalStore(subscribeMinute, currentMinute, () => null);
  const nowMs = minute === null ? null : minute * 60_000;
  const today = nowMs === null ? "" : localDate(new Date(nowMs), tz);
  const currentDay = profile ? dayForDate(profile.startDate, today) : 1;

  const saveProfile = useCallback(
    async (p: LearnerProfile) => {
      if (!store) return;
      await store.saveProfile(p);
      setProfile(p);
    },
    [store],
  );

  const setItem = useCallback(
    async (day: number, item: ChecklistItem, completed: boolean) => {
      if (!store) return;
      const prev = progress;
      const optimistic: ProgressRow = { day, item, completed, completedAt: completed ? new Date().toISOString() : null };
      setProgress((rows) => rows.filter((r) => !(r.day === day && r.item === item)).concat(optimistic));
      try {
        await store.setItem(day, item, completed);
      } catch (e) {
        setProgress(prev);
        setError(e instanceof Error ? e.message : String(e));
      }
    },
    [store, progress],
  );

  const logStudyTime = useCallback(
    async (day: number, seconds: number) => {
      if (!store) return;
      try {
        const s = await store.logStudyTime(day, seconds);
        if (s) setSessions((xs) => xs.concat(s));
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    },
    [store],
  );

  const signOut = useCallback(async () => {
    const sb = getBrowserSupabase();
    if (sb) await sb.auth.signOut();
    // Full reload so every client cache is cleared after sign-out.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/login";
  }, []);

  const saveSubmission = useCallback(
    async (n: NewSubmission) => {
      if (!store) throw new Error("Chưa sẵn sàng, hãy thử lại sau giây lát.");
      return store.saveSubmission(n);
    },
    [store],
  );
  const listSubmissions = useCallback(async (day: number) => (store ? store.listSubmissions(day) : []), [store]);
  const audioUrl = useCallback(async (path: string) => (store ? store.audioUrl(path) : null), [store]);

  const value = useMemo<LearnerData>(
    () => ({
      loading: loading || nowMs === null,
      error,
      mode: store?.mode ?? (getBrowserSupabase() ? "supabase" : "local"),
      email,
      profile,
      progress,
      sessions,
      today,
      currentDay,
      saveProfile,
      setItem,
      logStudyTime,
      signOut,
      saveSubmission,
      listSubmissions,
      audioUrl,
      store,
    }),
    [saveSubmission, listSubmissions, audioUrl, loading, nowMs, error, store, email, profile, progress, sessions, today, currentDay, saveProfile, setItem, logStudyTime, signOut],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLearnerData(): LearnerData {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLearnerData must be used inside LearnerDataProvider");
  return v;
}
