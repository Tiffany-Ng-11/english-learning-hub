"use client";

import type { ChecklistItem } from "@/lib/curriculum/types";
import { completedItems } from "@/lib/progress/stats";
import { useLearnerData } from "../LearnerDataProvider";

/** Marks one part of the lesson as done (same state as the lesson checklist). */
export function CompleteActivityButton({ day, item }: { day: number; item: ChecklistItem }) {
  const { progress, setItem, loading } = useLearnerData();
  const done = completedItems(progress, day).has(item);
  return (
    <button
      onClick={() => setItem(day, item, !done)}
      disabled={loading}
      aria-pressed={done}
      className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${done ? "border border-emerald-300 bg-emerald-50 text-emerald-800" : "bg-emerald-600 text-white hover:bg-emerald-700"} disabled:opacity-50`}
    >
      {done ? "Đã hoàn thành ✓ (bấm để bỏ)" : "Complete Activity"}
    </button>
  );
}
