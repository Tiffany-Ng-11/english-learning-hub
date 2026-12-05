"use client";

import { useCallback, useEffect, useState } from "react";
import type { Skill } from "@/lib/curriculum/types";
import type { NewSubmission, Submission } from "@/lib/database/types";
import { useLearnerData } from "../LearnerDataProvider";

/** Loads and adds submissions for one lesson + skill. */
export function useSubmissions(day: number, skill: Skill) {
  const { loading, listSubmissions, saveSubmission } = useLearnerData();
  const [items, setItems] = useState<Submission[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (loading) return;
    let cancelled = false;
    listSubmissions(day)
      .then((all) => !cancelled && setItems(all.filter((s) => s.skill === skill)))
      .catch((e) => !cancelled && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      cancelled = true;
    };
  }, [loading, day, skill, listSubmissions]);

  const add = useCallback(
    async (n: Omit<NewSubmission, "day" | "skill">) => {
      setError(null);
      try {
        const s = await saveSubmission({ ...n, day, skill });
        setItems((xs) => xs.concat(s));
        return s;
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        return null;
      }
    },
    [saveSubmission, day, skill],
  );

  const patch = useCallback((id: string, p: Partial<Submission>) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...p } : x))), []);

  return { items, add, patch, error, ready: !loading };
}
