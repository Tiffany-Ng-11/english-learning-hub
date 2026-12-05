"use client";

import { useState } from "react";
import type { Question } from "@/lib/curriculum/types";

const TYPE_VI = { "main-idea": "Ý chính", detail: "Chi tiết", inference: "Suy luận" } as const;

/** Learner answers first; the answer key is revealed only on request. */
export function QuestionList({ questions }: { questions: Question[] }) {
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [revealed, setRevealed] = useState(false);

  const mc = questions.filter((q) => q.options);
  const score = mc.filter((q) => picked[questions.indexOf(q)] === q.answer).length;

  return (
    <div className="space-y-3">
      <ol className="space-y-3">
        {questions.map((q, i) => (
          <li key={i} className="rounded-xl bg-slate-50 p-3">
            <div className="flex flex-wrap items-baseline gap-2 text-sm font-medium text-slate-800">
              <span>
                {i + 1}. {q.question}
              </span>
              {q.type && <span className="text-xs font-normal text-slate-500">({TYPE_VI[q.type]})</span>}
            </div>
            {q.options ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {q.options.map((o) => {
                  const chosen = picked[i] === o;
                  const correct = revealed && o === q.answer;
                  const wrong = revealed && chosen && o !== q.answer;
                  return (
                    <button
                      key={o}
                      onClick={() => setPicked((p) => ({ ...p, [i]: o }))}
                      className={`rounded-lg border px-3 py-1 text-sm ${
                        correct ? "border-emerald-500 bg-emerald-50 text-emerald-800" : wrong ? "border-rose-400 bg-rose-50 text-rose-800" : chosen ? "border-sky-500 bg-sky-50" : "border-slate-300 bg-white hover:bg-slate-100"
                      }`}
                    >
                      {o}
                    </button>
                  );
                })}
              </div>
            ) : (
              <textarea className="mt-2 w-full rounded-lg border border-slate-300 p-2 text-sm" rows={1} placeholder="Viết câu trả lời của bạn…" aria-label={`Answer ${i + 1}`} />
            )}
            {revealed && <div className="mt-2 text-sm text-emerald-800">Đáp án: {q.answer}</div>}
          </li>
        ))}
      </ol>
      <div className="flex items-center gap-3">
        <button onClick={() => setRevealed((r) => !r)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-50">
          {revealed ? "Ẩn đáp án" : "Xem đáp án"}
        </button>
        {revealed && mc.length > 0 && (
          <span className="text-sm text-slate-600">
            Trắc nghiệm đúng: {score}/{mc.length}
          </span>
        )}
      </div>
    </div>
  );
}
