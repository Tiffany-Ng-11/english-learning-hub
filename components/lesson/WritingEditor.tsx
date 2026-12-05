"use client";

import { useEffect, useState } from "react";
import { countWords, lengthStatus } from "@/lib/validation/text";
import { useLearnerData } from "../LearnerDataProvider";
import { ClientOnly } from "../ui/ClientOnly";
import { useSubmissions } from "./useSubmissions";
import { CopyTutorPrompt } from "../tutor/CopyTutorPrompt";
import { SaveClaudeFeedback } from "../tutor/SaveClaudeFeedback";
import { TutorReviewPanel } from "../tutor/TutorReviewPanel";
import { CompleteActivityButton } from "./CompleteActivityButton";
import type { LessonContext } from "@/lib/tutor/prompt";

interface Props {
  day: number;
  ctx: LessonContext;
  minWords: number;
  maxWords?: number;
}

const draftKey = (day: number) => `elh:draft:writing:${day}`;

export function WritingEditor(props: Props) {
  return (
    <ClientOnly fallback={<div className="h-48 animate-pulse rounded-xl bg-slate-100" />}>
      <Editor key={props.day} {...props} />
    </ClientOnly>
  );
}

function Editor({ day, ctx, minWords, maxWords }: Props) {
  useLearnerData();
  const { items, add, patch, error, ready } = useSubmissions(day, "writing");
  const textareaId = `writing-${day}`;
  const [text, setText] = useState(() => localStorage.getItem(draftKey(day)) ?? "");
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);

  // Autosave the draft in this browser.
  useEffect(() => {
    const id = setTimeout(() => {
      if (text) localStorage.setItem(draftKey(day), text);
      else localStorage.removeItem(draftKey(day));
    }, 400);
    return () => clearTimeout(id);
  }, [text, day]);

  const words = countWords(text);
  const status = lengthStatus(words, minWords, maxWords);
  const range = `${minWords}${maxWords ? `–${maxWords}` : "+"} từ`;
  const statusText = {
    empty: `Mục tiêu: ${range}`,
    short: `Còn thiếu ${minWords - words} từ (mục tiêu ${range})`,
    ok: `Đạt độ dài ✓ (${range})`,
    long: `Dài hơn mục tiêu ${words - maxWords!} từ. Thử rút gọn nhé.`,
  }[status];

  const submit = async () => {
    setSaving(true);
    const s = await add({ originalContent: text.trim() });
    setSaving(false);
    if (s) {
      setJustSaved(true);
      localStorage.removeItem(draftKey(day));
    }
  };

  const saveDraft = () => {
    if (text) localStorage.setItem(draftKey(day), text);
    else localStorage.removeItem(draftKey(day));
    setDraftSaved(true);
  };

  return (
    <div className="space-y-3">
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setJustSaved(false);
          setDraftSaved(false);
        }}
        rows={8}
        spellCheck={false}
        placeholder="Write your answer here…"
        aria-label="Writing draft"
        id={textareaId}
        className="w-full rounded-xl border border-slate-300 p-3 text-[15px] leading-relaxed focus:border-emerald-500 focus:outline-none"
      />
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className={status === "ok" ? "text-emerald-700" : status === "long" ? "text-amber-700" : "text-slate-600"}>
          <strong>{words}</strong> từ · {statusText}
        </span>
        <span className="text-xs text-slate-400">{draftSaved ? "Đã lưu nháp ✓" : "Bản nháp tự lưu trên trình duyệt này"}</span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={saveDraft} disabled={words === 0} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium disabled:opacity-50">
          Save Draft
        </button>
        <button
          onClick={submit}
          disabled={saving || words === 0 || !ready}
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {saving ? "Đang lưu…" : "Nộp bài (lưu bản gốc)"}
        </button>
        {status === "short" && words > 0 && <span className="text-xs text-slate-500">Bạn vẫn có thể nộp, nhưng hãy cố viết đủ độ dài.</span>}
        {justSaved && <span className="text-sm text-emerald-700">Đã lưu bài nộp ✓</span>}
        <CompleteActivityButton day={day} item="writing" />
      </div>
      {error && <p className="text-sm text-rose-600">Không lưu được: {error}</p>}
      <p className="text-xs text-slate-500">Sau khi nộp: chép đề + prompt sang Claude Chat, nhận sửa lỗi, rồi quay lại lưu bản sửa và nhận xét. Bản gốc luôn được giữ nguyên.</p>

      {items.length > 0 && (
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Bài đã nộp ({items.length})</div>
          <ul className="mt-1 space-y-2">
            {items
              .slice()
              .reverse()
              .map((s, i) => (
                <li key={s.id}>
                  <details open={i === 0} className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-sm">
                    <summary className="cursor-pointer text-slate-700">
                      {new Date(s.createdAt).toLocaleString("vi-VN")} · {countWords(s.originalContent ?? "")} từ{s.status === "reviewed" ? " · đã lưu nhận xét" : ""}
                    </summary>
                    {!s.review && <p className="mt-2 whitespace-pre-wrap">{s.originalContent}</p>}
                    <div className="mt-2 space-y-2">
                      {s.review ? (
                        <TutorReviewPanel
                          review={s.review}
                          original={s.originalContent ?? ""}
                          originalLabel="Bản gốc của bạn"
                          reviewedAt={s.reviewedAt}
                          onRewrite={() => {
                            setText(s.originalContent ?? "");
                            document.getElementById(textareaId)?.focus();
                          }}
                        />
                      ) : (
                        <>
                          <CopyTutorPrompt ctx={ctx} input={{ skill: "writing", text: s.originalContent ?? "", minWords, maxWords }} />
                          <SaveClaudeFeedback
                            day={day}
                            skill="writing"
                            submissionId={s.id}
                            learnerText={s.originalContent ?? ""}
                            onSaved={(review, reviewedAt) => patch(s.id, { review, reviewedAt, status: "reviewed" })}
                          />
                        </>
                      )}
                    </div>
                  </details>
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}
