"use client";

import { ERROR_CATEGORY_VI, type Feedback } from "@/lib/ai/feedback-schema";

/** Renders structured AI feedback. The learner's original text is shown elsewhere and never replaced. */
export function FeedbackPanel({ feedback, onRewrite }: { feedback: Feedback; onRewrite?: () => void }) {
  return (
    <div className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/50 p-3 text-sm">
      <div className="text-xs font-semibold uppercase tracking-wide text-sky-800">Nhận xét của AI</div>
      <p className="whitespace-pre-line">{feedback.overall_feedback}</p>

      {feedback.strengths.length > 0 && (
        <div>
          <div className="font-medium text-emerald-800">Điểm tốt</div>
          <ul className="list-disc pl-5">
            {feedback.strengths.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <div className="font-medium text-rose-800">Lỗi cần sửa ({feedback.errors.length})</div>
        {feedback.errors.length === 0 ? (
          <p className="text-slate-600">Không có lỗi đáng kể. 👏</p>
        ) : (
          <ul className="mt-1 space-y-2">
            {feedback.errors.map((e, i) => (
              <li key={i} className="rounded-lg bg-white p-2">
                <div className="text-xs text-slate-500">{ERROR_CATEGORY_VI[e.category]}</div>
                <div>
                  <span className="text-rose-700 line-through">{e.original}</span> → <span className="font-medium text-emerald-700">{e.corrected}</span>
                </div>
                <div className="mt-0.5 text-slate-700">{e.explanation_vi}</div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {feedback.acceptable_alternatives.length > 0 && (
        <div>
          <div className="font-medium text-slate-700">Cách nói khác vẫn đúng (không phải lỗi)</div>
          <ul className="list-disc pl-5 text-slate-600">
            {feedback.acceptable_alternatives.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      {feedback.corrected_version && (
        <details>
          <summary className="cursor-pointer font-medium">Bản đã sửa lỗi (giữ ý của bạn)</summary>
          <p className="mt-1 whitespace-pre-wrap rounded-lg bg-white p-2">{feedback.corrected_version}</p>
        </details>
      )}
      {feedback.natural_version && (
        <details>
          <summary className="cursor-pointer font-medium">Cách viết/nói tự nhiên hơn</summary>
          <p className="mt-1 whitespace-pre-wrap rounded-lg bg-white p-2">{feedback.natural_version}</p>
        </details>
      )}
      {feedback.practice_recommendation && (
        <p>
          <span className="font-medium">Nên luyện thêm: </span>
          {feedback.practice_recommendation}
        </p>
      )}
      {feedback.next_exercise && (
        <p className="rounded-lg bg-amber-50 p-2">
          <span className="font-medium">Bài tập tiếp theo: </span>
          {feedback.next_exercise}
        </p>
      )}
      {onRewrite && (
        <button onClick={onRewrite} className="rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-sm font-medium text-sky-800 hover:bg-sky-50">
          Viết lại bài (tự sửa các lỗi trên)
        </button>
      )}
      <p className="text-xs text-slate-500">AI có thể sai. Nếu bạn thấy một “lỗi” thực ra vẫn đúng, cứ giữ cách của bạn.</p>
    </div>
  );
}
