"use client";

import Link from "next/link";
import type { MonthDef, WeekDef } from "@/data/curriculum/weeks";
import { dayCompletion } from "@/lib/progress/stats";
import { useLearnerData } from "../LearnerDataProvider";
import { ProgressBar } from "../ui/primitives";

interface Item {
  day: number;
  week: number;
  title: string;
  isAssessment: boolean;
  isReviewDay: boolean;
}

export function RoadmapView({ months, weeks, lessons }: { months: MonthDef[]; weeks: WeekDef[]; lessons: Item[] }) {
  const { progress, currentDay, profile } = useLearnerData();
  const today = profile ? currentDay : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Lộ trình 6 tháng · 26 tuần · 182 ngày</h1>
        <p className="mt-1 text-sm text-slate-600">Thứ tự bài học cố định theo lộ trình. Bấm vào một ngày để mở bài.</p>
      </div>
      {months.map((m) => {
        const monthDays = lessons.filter((l) => m.weeks.includes(l.week));
        const monthPct = monthDays.reduce((a, l) => a + dayCompletion(progress, l.day), 0) / monthDays.length;
        return (
          <section key={m.month} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold">
                Month {m.month} – {m.title}
              </h2>
              <span className="text-xs text-slate-500">{Math.round(monthPct)}% hoàn thành</span>
            </div>
            <p className="mt-1 text-sm text-slate-600">{m.objective}</p>
            <div className="mt-2">
              <ProgressBar value={monthPct} />
            </div>
            <div className="mt-4 space-y-4">
              {weeks
                .filter((w) => w.month === m.month)
                .map((w) => (
                  <div key={w.week}>
                    <h3 className="text-sm font-semibold text-slate-800">
                      Week {w.week} – {w.title}
                      {w.project && <span className="ml-2 font-normal text-slate-500">({w.project})</span>}
                    </h3>
                    <ol className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
                      {lessons
                        .filter((l) => l.week === w.week)
                        .map((l) => {
                          const pct = dayCompletion(progress, l.day);
                          const isToday = l.day === today;
                          return (
                            <li key={l.day}>
                              <Link
                                href={`/lessons/${l.day}`}
                                className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-sm transition hover:bg-slate-50 ${
                                  isToday ? "border-emerald-500 ring-2 ring-emerald-200" : "border-slate-200"
                                } ${pct === 100 ? "bg-emerald-50" : ""}`}
                              >
                                <span className="w-9 shrink-0 text-xs font-semibold text-slate-500">D{l.day}</span>
                                <span className="flex-1 truncate">{l.title}</span>
                                {pct === 100 ? (
                                  <span className="text-emerald-600" aria-label="Hoàn thành">✓</span>
                                ) : pct > 0 ? (
                                  <span className="text-xs text-amber-600">{pct}%</span>
                                ) : l.isAssessment ? (
                                  <span className="text-xs text-rose-600">Test</span>
                                ) : null}
                              </Link>
                            </li>
                          );
                        })}
                    </ol>
                  </div>
                ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
