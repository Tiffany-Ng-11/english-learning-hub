"use client";

import { useState } from "react";
import type { Feedback } from "@/lib/ai/feedback-schema";
import type { Skill } from "@/lib/curriculum/types";
import { useLearnerData } from "../LearnerDataProvider";
import { requestFeedback, useAiEnabled, type FeedbackRequest } from "./useAiFeedback";

/** Requests AI feedback for a saved submission, stores it and records the errors. */
export function GetFeedbackButton({ submissionId, request, onDone }: { submissionId: string; request: FeedbackRequest; onDone: (f: Feedback) => void }) {
  const enabled = useAiEnabled();
  const { store } = useLearnerData();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (enabled === null) return null;
  if (!enabled) return <p className="text-xs text-slate-500">Nhận xét bằng AI chưa bật (cần ANTHROPIC_API_KEY trên server).</p>;

  const run = async () => {
    if (!store) return;
    setBusy(true);
    setError(null);
    try {
      const fb = await requestFeedback(request);
      await store.saveFeedback(submissionId, fb);
      await store.recordErrors(request.day, request.skill as Skill, fb);
      onDone(fb);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <button onClick={run} disabled={busy || !store} className="rounded-lg bg-sky-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50">
        {busy ? "AI đang đọc bài… (có thể mất ~30 giây)" : "Nhận xét bằng AI"}
      </button>
      {error && <p className="mt-1 text-sm text-rose-600">{error}</p>}
    </div>
  );
}
