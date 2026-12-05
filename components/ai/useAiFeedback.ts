"use client";

import { useEffect, useState } from "react";
import { finalizeFeedback, type Feedback } from "@/lib/ai/feedback-schema";

let statusPromise: Promise<boolean> | null = null;
function fetchStatus() {
  statusPromise ??= fetch("/api/ai-status")
    .then((r) => r.json())
    .then((j: { enabled?: boolean }) => Boolean(j.enabled))
    .catch(() => false);
  return statusPromise;
}

export function useAiEnabled(): boolean | null {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    fetchStatus().then((v) => alive && setEnabled(v));
    return () => {
      alive = false;
    };
  }, []);
  return enabled;
}

export type FeedbackRequest =
  | { skill: "writing"; day: number; text: string; minWords: number; maxWords?: number }
  | { skill: "speaking"; day: number; transcript: string; durationSeconds?: number };

/** Calls the server route and re-validates the result in the browser before it is stored. */
export async function requestFeedback(req: FeedbackRequest): Promise<Feedback> {
  const res = await fetch("/api/ai-feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(req) });
  const json = (await res.json().catch(() => ({}))) as { feedback?: unknown; error?: string };
  if (!res.ok) throw new Error(json.error ?? `Lỗi ${res.status}`);
  const learnerText = req.skill === "writing" ? req.text : req.transcript;
  const fb = finalizeFeedback(json.feedback, learnerText);
  if (!fb) throw new Error("Nhận xét không hợp lệ, hãy thử lại.");
  return fb;
}
