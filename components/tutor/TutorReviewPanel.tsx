"use client";

import Link from "next/link";
import { ERROR_CATEGORY_VI, type TutorReview } from "@/lib/tutor/review";

/** Shows a saved Claude Chat review. The learner's original is shown beside it, never replaced. */
export function TutorReviewPanel({ review, original, originalLabel, reviewedAt, onRewrite }: { review: TutorReview; original: string; originalLabel: string; reviewedAt?: string | null; onRewrite?: () => void }) {
  return (
    <div className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/50 p-3 text-sm">
      <div className="text-xs font-semibold uppercase tracking-wide text-sky-800">
        Nhận xét từ Claude Chat (bạn tự lưu){reviewedAt ? ` · ${new Date(reviewedAt).toLocaleString("vi-VN")}` : ""}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <div className="text-xs font-medium text-slate-500">{originalLabel}</div>
          <p className="mt-1 whitespace-pre-wrap rounded-lg bg-white p-2">{original}</p>
        </div>
        <div>
          <div className="text-xs font-medium text-slate-500">Bản đã sửa</div>
          <p className="mt-1 whitespace-pre-wrap rounded-lg bg-white p-2">{review.correctedVersion || "(chưa lưu bản sửa)"}</p>
        </div>
      </div>
      {review.tutorFeedback && (
        <details>
          <summary className="cursor-pointer font-medium">Nhận xét của gia sư</summary>
          <p className="mt-1 whitespace-pre-wrap rounded-lg bg-white p-2">{review.tutorFeedback}</p>
        </details>
      )}
      {review.mistakes.length > 0 && (
        <div>
          <div className="font-medium text-rose-800">Lỗi đã lưu ({review.mistakes.length})</div>
          <ul className="mt-1 space-y-1.5">
            {review.mistakes.map((e, i) => (
              <li key={i} className="rounded-lg bg-white p-2">
                <div className="text-xs text-slate-500">{ERROR_CATEGORY_VI[e.category]}</div>
                <div>
                  <span className="text-rose-700 line-through">{e.original}</span> → <span className="font-medium text-emerald-700">{e.corrected}</span>
                </div>
                {e.explanation && <div className="mt-0.5 text-slate-700">{e.explanation}</div>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {review.learningNotes && (
        <p className="rounded-lg bg-white p-2">
          <span className="font-medium">Ghi chú của bạn: </span>
          {review.learningNotes}
        </p>
      )}
      {review.nextExercise && (
        <p className="rounded-lg bg-amber-50 p-2">
          <span className="font-medium">Bài tập luyện thêm: </span>
          {review.nextExercise}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Link href="/errors" className="rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-sm font-medium text-sky-800 hover:bg-sky-50">
          Review Mistakes
        </Link>
        {onRewrite && (
          <button onClick={onRewrite} className="rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-sm font-medium text-sky-800 hover:bg-sky-50">
            Viết lại bài (tự sửa)
          </button>
        )}
      </div>
    </div>
  );
}
