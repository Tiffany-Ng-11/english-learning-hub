"use client";

import Link from "next/link";
import { CHECKLIST_ITEMS, SKILL_LABEL_VI } from "@/lib/curriculum/types";
import { MONTHS } from "@/data/curriculum/weeks";
import { completedItems, dayCompletion, studyStreak, totalMinutes, unfinishedBefore, weeklySummary } from "@/lib/progress/stats";
import { useLearnerData } from "../LearnerDataProvider";
import { ButtonLink, Card, ProgressBar, Stat } from "../ui/primitives";

export interface LessonSummary {
  day: number;
  week: number;
  month: number;
  title: string;
  weekTitle: string;
  reviewFromDays: number[];
  isAssessment: boolean;
}

export function Dashboard({ lessons }: { lessons: LessonSummary[] }) {
  const { loading, profile, progress, sessions, today, currentDay } = useLearnerData();

  if (loading) return <p className="text-slate-500">Đang tải…</p>;

  if (!profile) {
    return (
      <Card title="Chào mừng bạn đến với English Learning Hub 👋">
        <p className="text-sm text-slate-700">
          Lộ trình 182 ngày, 45 phút mỗi ngày với 4 kỹ năng Nghe, Nói, Đọc, Viết. Trước tiên, hãy thiết lập hồ sơ và chọn ngày bắt đầu (Day 1).
        </p>
        <div className="mt-4">
          <ButtonLink href="/settings">Thiết lập hồ sơ</ButtonLink>
        </div>
      </Card>
    );
  }

  const tz = profile.timezone;
  const notStarted = currentDay === 0;
  const viewDay = notStarted ? 1 : currentDay;
  const lesson = lessons[viewDay - 1];
  const month = MONTHS.find((m) => m.month === lesson.month)!;
  const done = completedItems(progress, viewDay);
  const pct = dayCompletion(progress, viewDay);
  const streak = studyStreak(progress, today, tz);
  const minutes = totalMinutes(sessions);
  const week = weeklySummary(progress, sessions, today, tz);
  const behind = unfinishedBefore(progress, viewDay);
  const reviewDays = lesson.reviewFromDays.map((d) => lessons[d - 1]);
  const lessonsDone = lessons.filter((l) => dayCompletion(progress, l.day) === 100).length;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-slate-500">
          {profile.displayName ? `Chào ${profile.displayName}! ` : ""}
          {notStarted ? `Khóa học bắt đầu ngày ${profile.startDate}. Bạn có thể xem trước Day 1.` : `Hôm nay là ngày ${today}.`}
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
          Day {viewDay}/182: {lesson.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Tháng {lesson.month} – {month.title} · Tuần {lesson.week} – {lesson.weekTitle}
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-[1fr_1fr]">
        <Card title="Checklist hôm nay">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-slate-600">Hoàn thành</span>
            <span className="font-semibold text-emerald-700">{pct}%</span>
          </div>
          <ProgressBar value={pct} />
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
            {CHECKLIST_ITEMS.map((i) => (
              <li key={i} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 ${done.has(i) ? "bg-emerald-50 text-emerald-800" : "bg-slate-50 text-slate-700"}`}>
                <span aria-hidden>{done.has(i) ? "✓" : "○"}</span>
                {SKILL_LABEL_VI[i]}
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <ButtonLink href={`/lessons/${viewDay}`}>{pct > 0 && pct < 100 ? "Tiếp tục bài hôm nay" : "Start Today's Lesson"}</ButtonLink>
          </div>
        </Card>

        <Card title="Ôn tập sắp tới">
          {reviewDays.length === 0 ? (
            <p className="text-sm text-slate-600">Chưa có mục ôn tập. Mục ôn sẽ xuất hiện theo lịch 1–3–7–14–30 ngày sau khi học.</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {reviewDays.map((r) => (
                <li key={r.day}>
                  <Link href={`/lessons/${r.day}`} className="text-sky-700 hover:underline">
                    Day {r.day}: {r.title}
                  </Link>
                  <span className="ml-2 text-xs text-slate-500">({viewDay - r.day} ngày trước)</span>
                </li>
              ))}
            </ul>
          )}
          {behind.length > 0 && !notStarted && (
            <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              Còn {behind.length} bài trước chưa xong.{" "}
              <Link href={`/lessons/${behind[0]}`} className="font-medium underline">
                Học bù Day {behind[0]}
              </Link>
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Chuỗi ngày học" value={`${streak} 🔥`} hint="ngày liên tiếp" />
        <Stat label="Tổng thời gian" value={`${Math.floor(minutes / 60)}h ${minutes % 60}m`} hint="từ đồng hồ bài học" />
        <Stat label="Bài đã xong" value={`${lessonsDone}/182`} />
        <Stat label="Tuần · Tháng" value={`${lesson.week} · ${lesson.month}`} hint="trên 26 tuần · 6 tháng" />
      </div>

      <Card title="Tóm tắt 7 ngày qua">
        <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div>
            <div className="text-2xl font-bold">{week.activeDays}/7</div>
            <div className="text-slate-500">ngày có học</div>
          </div>
          <div>
            <div className="text-2xl font-bold">{week.minutes}</div>
            <div className="text-slate-500">phút</div>
          </div>
          <div>
            <div className="text-2xl font-bold">{week.itemsCompleted}</div>
            <div className="text-slate-500">mục checklist</div>
          </div>
          <div>
            <div className="text-2xl font-bold">{week.lessonsCompleted}</div>
            <div className="text-slate-500">bài hoàn thành</div>
          </div>
        </div>
      </Card>
    </div>
  );
}
