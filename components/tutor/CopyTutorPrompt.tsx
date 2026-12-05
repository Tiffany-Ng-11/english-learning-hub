"use client";

import { useState } from "react";
import { buildTutorPrompt, type LessonContext, type PromptInput } from "@/lib/tutor/prompt";
import { useLearnerData } from "../LearnerDataProvider";

const CLAUDE_URL = "https://claude.ai/new";

/**
 * Builds the exercise + tutor prompt and copies it with the browser clipboard API.
 * Nothing is sent anywhere: the learner pastes it into Claude Chat themselves.
 */
export function CopyTutorPrompt({ ctx, input }: { ctx: LessonContext; input: PromptInput }) {
  const { profile } = useLearnerData();
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  const [show, setShow] = useState(false);
  const prompt = buildTutorPrompt(profile?.currentLevel ?? "A2", ctx, input);

  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("no clipboard");
      await navigator.clipboard.writeText(prompt);
      setState("copied");
    } catch {
      setState("manual");
      setShow(true);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={copy} className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-semibold text-white hover:bg-slate-900">
          Copy Exercise + Tutor Prompt
        </button>
        <button onClick={() => setShow((v) => !v)} className="text-xs text-slate-600 underline">
          {show ? "Ẩn prompt" : "Xem prompt"}
        </button>
      </div>
      {state === "copied" && (
        <p className="text-xs text-emerald-700">
          Đã chép vào clipboard. Mở Claude Chat (
          <a href={CLAUDE_URL} target="_blank" rel="noopener noreferrer" className="underline">
            claude.ai
          </a>
          ), dán vào cuộc trò chuyện mới và gửi. Sau đó quay lại đây để lưu nhận xét.
        </p>
      )}
      {state === "manual" && <p className="text-xs text-amber-800">Trình duyệt không cho chép tự động. Hãy bôi đen toàn bộ đoạn dưới đây và chép thủ công.</p>}
      {show && (
        <textarea
          readOnly
          value={prompt}
          rows={8}
          aria-label="Exercise + tutor prompt"
          className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 font-mono text-xs"
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
      <p className="text-xs text-slate-500">Website không tự gửi gì cho Claude. Bạn tự dán prompt vào Claude Chat.</p>
    </div>
  );
}
