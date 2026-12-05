"use client";

import { useState } from "react";
import { ERROR_CATEGORY_VI, REVIEW_CATEGORIES, emptyReview, parseClaudeReply, tutorReviewSchema, type Mistake, type TutorReview } from "@/lib/tutor/review";
import type { Skill } from "@/lib/curriculum/types";
import { useLearnerData } from "../LearnerDataProvider";

interface Props {
  day: number;
  skill: Extract<Skill, "writing" | "speaking">;
  submissionId: string;
  /** The original answer or transcript, used to check quoted mistakes. */
  learnerText: string;
  onSaved: (review: TutorReview, reviewedAt: string) => void;
}

const field = "mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm font-normal";

/** Form for saving what Claude Chat said: corrected version, feedback, notes and mistakes. */
export function SaveClaudeFeedback({ day, skill, submissionId, learnerText, onSaved }: Props) {
  const { store } = useLearnerData();
  const [open, setOpen] = useState(false);
  const [reply, setReply] = useState("");
  const [r, setR] = useState<TutorReview>(emptyReview);
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof TutorReview>(k: K, v: TutorReview[K]) => setR((x) => ({ ...x, [k]: v }));
  const setMistake = (i: number, p: Partial<Mistake>) => set("mistakes", r.mistakes.map((m, j) => (j === i ? { ...m, ...p } : m)));

  const fill = () => {
    setError(null);
    const { review, foundJson, dropped } = parseClaudeReply(reply, learnerText);
    setR((x) => ({ ...review, learningNotes: x.learningNotes }));
    setInfo(
      foundJson
        ? `Đã điền ${review.mistakes.length} lỗi từ câu trả lời.${dropped ? ` Bỏ qua ${dropped} mục không khớp với bài của bạn (hoặc nói về phát âm).` : ""} Kiểm tra lại rồi bấm lưu.`
        : "Không thấy khối JSON, nên toàn bộ câu trả lời được đưa vào ô nhận xét. Bạn tự điền bản sửa và các lỗi nếu muốn.",
    );
  };

  const save = async () => {
    if (!store) return;
    setError(null);
    const clean: TutorReview = { ...r, mistakes: r.mistakes.filter((m) => m.original.trim() || m.corrected.trim()) };
    const v = tutorReviewSchema.safeParse(clean);
    if (!v.success) {
      setError("Mỗi lỗi cần có cả phần gốc và phần đã sửa. Kiểm tra lại các ô lỗi.");
      return;
    }
    if (!v.data.correctedVersion.trim() && !v.data.tutorFeedback.trim()) {
      setError("Hãy dán ít nhất bản đã sửa hoặc nhận xét của gia sư.");
      return;
    }
    setSaving(true);
    try {
      const reviewedAt = await store.saveTutorReview(submissionId, v.data);
      if (v.data.mistakes.length) await store.recordErrors(day, skill, submissionId, v.data.mistakes, v.data.nextExercise);
      onSaved(v.data, reviewedAt);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-sm font-semibold text-sky-800 hover:bg-sky-50">
        Save Claude Feedback
      </button>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/40 p-3 text-sm">
      <div className="font-semibold text-sky-900">Lưu nhận xét từ Claude Chat</div>
      <label className="block font-medium text-slate-700">
        1. Dán toàn bộ câu trả lời của Claude (không bắt buộc)
        <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={4} className={field} placeholder="Paste Claude's reply here…" />
      </label>
      <button onClick={fill} disabled={!reply.trim()} className="rounded-lg bg-sky-700 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50">
        Điền tự động từ câu trả lời
      </button>
      {info && <p className="text-xs text-sky-800">{info}</p>}

      <div className="font-medium text-slate-700">2. Kiểm tra và sửa nếu cần</div>
      <label className="block text-slate-700">
        Bản đã sửa (corrected version)
        <textarea value={r.correctedVersion} onChange={(e) => set("correctedVersion", e.target.value)} rows={4} className={field} />
      </label>
      <label className="block text-slate-700">
        Nhận xét của gia sư
        <textarea value={r.tutorFeedback} onChange={(e) => set("tutorFeedback", e.target.value)} rows={5} className={field} />
      </label>
      <label className="block text-slate-700">
        Ghi chú học tập của bạn
        <textarea value={r.learningNotes} onChange={(e) => set("learningNotes", e.target.value)} rows={2} className={field} placeholder="Điều mình muốn nhớ từ bài này…" />
      </label>
      <label className="block text-slate-700">
        Bài tập luyện thêm
        <input value={r.nextExercise} onChange={(e) => set("nextExercise", e.target.value)} className={field} />
      </label>

      <div>
        <div className="text-slate-700">Lỗi sẽ được thêm vào trang Lỗi của tôi ({r.mistakes.length})</div>
        <ul className="mt-1 space-y-2">
          {r.mistakes.map((m, i) => (
            <li key={i} className="grid gap-1 rounded-lg border border-slate-200 bg-white p-2 sm:grid-cols-2">
              <select value={m.category} onChange={(e) => setMistake(i, { category: e.target.value as Mistake["category"] })} className="rounded border border-slate-300 p-1 text-sm" aria-label="Loại lỗi">
                {REVIEW_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {ERROR_CATEGORY_VI[c]}
                  </option>
                ))}
              </select>
              <button onClick={() => set("mistakes", r.mistakes.filter((_, j) => j !== i))} className="justify-self-end text-xs text-rose-700 underline">
                Xóa lỗi này
              </button>
              <input value={m.original} onChange={(e) => setMistake(i, { original: e.target.value })} placeholder="Gốc (bạn viết/nói)" aria-label="Gốc" className="rounded border border-slate-300 p-1 text-sm" />
              <input value={m.corrected} onChange={(e) => setMistake(i, { corrected: e.target.value })} placeholder="Đã sửa" aria-label="Đã sửa" className="rounded border border-slate-300 p-1 text-sm" />
              <input value={m.explanation} onChange={(e) => setMistake(i, { explanation: e.target.value })} placeholder="Giải thích (tiếng Việt)" aria-label="Giải thích" className="rounded border border-slate-300 p-1 text-sm sm:col-span-2" />
            </li>
          ))}
        </ul>
        <button
          onClick={() => set("mistakes", r.mistakes.concat({ category: "grammar", original: "", corrected: "", explanation: "" }))}
          className="mt-2 text-xs font-medium text-sky-800 underline"
        >
          + Thêm lỗi
        </button>
      </div>

      {skill === "speaking" && <p className="text-xs text-slate-500">Nhận xét chỉ dựa trên transcript, nên không đánh giá phát âm.</p>}
      {error && <p className="text-rose-600">{error}</p>}
      <div className="flex gap-2">
        <button onClick={save} disabled={saving} className="rounded-lg bg-sky-700 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50">
          {saving ? "Đang lưu…" : "Save Claude Feedback"}
        </button>
        <button onClick={() => setOpen(false)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
          Đóng
        </button>
      </div>
    </div>
  );
}
