"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLearnerData } from "@/components/LearnerDataProvider";
import { Badge, Card } from "@/components/ui/primitives";
import { ERROR_CATEGORY_VI, type ErrorCategory } from "@/lib/tutor/review";
import type { ErrorMastery, ErrorRecord } from "@/lib/database/types";

const MASTERY_VI: Record<ErrorMastery, string> = { open: "Cần sửa", improving: "Đang tiến bộ", mastered: "Đã nắm" };

export default function ErrorsPage() {
  const { store, loading } = useLearnerData();
  const [errors, setErrors] = useState<ErrorRecord[] | null>(null);
  const [showMastered, setShowMastered] = useState(false);

  useEffect(() => {
    if (loading || !store) return;
    let alive = true;
    store.listErrors().then((xs) => alive && setErrors(xs));
    return () => {
      alive = false;
    };
  }, [loading, store]);

  if (loading || errors === null) return <p className="text-slate-500">Đang tải…</p>;

  const visible = errors.filter((e) => showMastered || e.mastery !== "mastered");
  const byCategory = new Map<ErrorCategory, ErrorRecord[]>();
  for (const e of visible) byCategory.set(e.category, (byCategory.get(e.category) ?? []).concat(e));
  const categories = [...byCategory.entries()].sort((a, b) => sum(b[1]) - sum(a[1]));

  const setMastery = async (id: string, m: ErrorMastery) => {
    await store?.setErrorMastery(id, m);
    setErrors((xs) => xs!.map((x) => (x.id === id ? { ...x, mastery: m } : x)));
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Lỗi của tôi</h1>
        <p className="mt-1 text-sm text-slate-600">Các lỗi bạn đã lưu từ nhận xét của Claude Chat cho bài viết và bài nói. Lỗi lặp lại được cộng dồn số lần, xếp theo nhóm gặp nhiều nhất.</p>
      </div>
      {errors.length === 0 ? (
        <Card>
          <p className="text-sm text-slate-600">
            Chưa có lỗi nào được ghi lại. Hãy nộp một bài viết và dùng “Copy Exercise + Tutor Prompt” rồi “Save Claude Feedback” trong <Link href="/lessons" className="text-sky-700 underline">bài học hôm nay</Link>.
          </p>
        </Card>
      ) : (
        <>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={showMastered} onChange={(e) => setShowMastered(e.target.checked)} /> Hiện cả lỗi đã nắm
          </label>
          {categories.map(([cat, list]) => (
            <Card key={cat} title={`${ERROR_CATEGORY_VI[cat]} · ${sum(list)} lần`}>
              <ul className="space-y-3">
                {list
                  .sort((a, b) => b.occurrences - a.occurrences)
                  .map((e) => (
                    <li key={e.id} className="rounded-lg bg-slate-50 p-3 text-sm">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-rose-700 line-through">{e.original}</span> → <span className="font-medium text-emerald-700">{e.corrected}</span>
                        <Badge tone={e.occurrences > 1 ? "red" : "slate"}>{e.occurrences} lần</Badge>
                        <Badge tone={e.mastery === "mastered" ? "green" : e.mastery === "improving" ? "amber" : "slate"}>{MASTERY_VI[e.mastery]}</Badge>
                      </div>
                      <p className="mt-1 text-slate-700">{e.explanation}</p>
                      {e.relatedExercise && <p className="mt-1 text-xs text-slate-600">Bài tập gợi ý: {e.relatedExercise}</p>}
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                        {e.day && (
                          <Link href={`/lessons/${e.day}`} className="text-sky-700 underline">
                            Day {e.day} · {e.skill}
                          </Link>
                        )}
                        {e.mastery !== "mastered" ? (
                          <button onClick={() => setMastery(e.id, "mastered")} className="rounded border border-emerald-300 bg-white px-2 py-0.5 text-emerald-800">
                            Đánh dấu đã nắm
                          </button>
                        ) : (
                          <button onClick={() => setMastery(e.id, "open")} className="rounded border border-slate-300 bg-white px-2 py-0.5">
                            Mở lại
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
              </ul>
            </Card>
          ))}
        </>
      )}
    </div>
  );
}

const sum = (xs: ErrorRecord[]) => xs.reduce((a, e) => a + e.occurrences, 0);
