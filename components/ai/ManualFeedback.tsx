"use client";

import { useState } from "react";
import { finalizeFeedback, type Feedback } from "@/lib/ai/feedback-schema";
import { buildManualPrompt, extractJsonFromReply, type LessonContext } from "@/lib/ai/manual-prompt";
import { useLearnerData } from "../LearnerDataProvider";

type Input = { skill: "writing"; text: string; minWords: number; maxWords?: number } | { skill: "speaking"; transcript: string; durationSeconds?: number };

/**
 * No-API-key option: copy a ready prompt, ask Claude on claude.ai, then (optionally) paste
 * the reply back so the feedback and mistakes are saved after validation.
 */
export function ManualFeedback({ ctx, input, submissionId, onDone }: { ctx: LessonContext; input: Input; submissionId: string; onDone: (f: Feedback) => void }) {
  const { store } = useLearnerData();
  const [step, setStep] = useState<"idle" | "copied" | "manual-copy">("idle");
  const [reply, setReply] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const prompt = buildManualPrompt(ctx, input);

  const copy = async () => {
    setError(null);
    try {
      await navigator.clipboard.writeText(prompt);
      setStep("copied");
      window.open("https://claude.ai/new", "_blank", "noopener,noreferrer");
    } catch {
      setStep("manual-copy"); // clipboard blocked: show the prompt to copy by hand
    }
  };

  const save = async () => {
    if (!store) return;
    setError(null);
    const raw = extractJsonFromReply(reply);
    if (raw === null) {
      setError("Không tìm thấy phần JSON trong câu trả lời. Hãy chép cả câu trả lời của Claude, gồm khối ```json ở cuối.");
      return;
    }
    const fb = finalizeFeedback(raw, input.skill === "writing" ? input.text : input.transcript);
    if (!fb) {
      setError("Phần JSON chưa đúng định dạng. Bạn có thể nhắn Claude: “Please resend only the JSON block with the exact keys.” rồi dán lại.");
      return;
    }
    setSaving(true);
    try {
      await store.saveFeedback(submissionId, fb);
      await store.recordErrors(ctx.day, input.skill, fb);
      onDone(fb);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-2 rounded-lg border border-dashed border-slate-300 bg-white p-2 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={copy} className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-semibold text-white hover:bg-slate-900">
          Sao chép để hỏi Claude
        </button>
        <span className="text-xs text-slate-500">Không cần API key: dùng tài khoản claude.ai của bạn.</span>
      </div>

      {step === "copied" && (
        <p className="text-xs text-emerald-700">
          Đã chép prompt ✓. Dán vào cuộc trò chuyện mới trên claude.ai (nếu tab chưa mở, vào{" "}
          <a href="https://claude.ai/new" target="_blank" rel="noopener noreferrer" className="underline">
            claude.ai
          </a>
          ).
        </p>
      )}
      {step === "manual-copy" && (
        <div>
          <p className="text-xs text-slate-600">Trình duyệt chặn sao chép tự động. Hãy bôi đen và chép đoạn dưới đây:</p>
          <textarea readOnly value={prompt} rows={6} className="mt-1 w-full rounded border border-slate-300 p-2 font-mono text-xs" onFocus={(e) => e.currentTarget.select()} />
        </div>
      )}

      {step !== "idle" && (
        <div className="space-y-2">
          <label className="block text-xs font-medium text-slate-700">
            (Không bắt buộc) Dán câu trả lời của Claude vào đây để lưu nhận xét và ghi lỗi vào “Lỗi của tôi”:
            <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={4} className="mt-1 w-full rounded border border-slate-300 p-2 text-xs font-normal" placeholder="Dán toàn bộ câu trả lời, gồm khối ```json ở cuối" />
          </label>
          <button onClick={save} disabled={!reply.trim() || saving || !store} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50 disabled:opacity-50">
            {saving ? "Đang lưu…" : "Lưu nhận xét"}
          </button>
        </div>
      )}
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}
