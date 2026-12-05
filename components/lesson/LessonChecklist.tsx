"use client";

import { CHECKLIST_ITEMS, SKILL_LABEL_VI, SKILL_MINUTES } from "@/lib/curriculum/types";
import { completedItems, dayCompletion } from "@/lib/progress/stats";
import { useLearnerData } from "../LearnerDataProvider";
import { ProgressBar } from "../ui/primitives";

export function LessonChecklist({ day }: { day: number }) {
  const { progress, setItem, loading } = useLearnerData();
  const done = completedItems(progress, day);
  const pct = dayCompletion(progress, day);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700">Hoàn thành hôm nay</span>
        <span className="font-semibold text-emerald-700">{pct}%</span>
      </div>
      <ProgressBar value={pct} label="Tiến độ bài học" />
      <ul className="mt-3 space-y-1.5">
        {CHECKLIST_ITEMS.map((item) => (
          <li key={item}>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-slate-50">
              <input
                type="checkbox"
                className="h-5 w-5 accent-emerald-600"
                checked={done.has(item)}
                disabled={loading}
                onChange={(e) => setItem(day, item, e.target.checked)}
              />
              <span className={`flex-1 text-sm ${done.has(item) ? "text-slate-400 line-through" : "text-slate-800"}`}>
                {SKILL_LABEL_VI[item]}
              </span>
              <span className="text-xs text-slate-500">{SKILL_MINUTES[item]} phút</span>
            </label>
          </li>
        ))}
      </ul>
      {pct === 100 && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Tuyệt vời! Bạn đã hoàn thành bài học hôm nay. 🎉</p>}
    </div>
  );
}
