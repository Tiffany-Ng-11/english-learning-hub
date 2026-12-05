"use client";

import { useState } from "react";
import type { VocabItem } from "@/lib/curriculum/types";
import { useLearnerData } from "../LearnerDataProvider";

/** Saves the lesson's vocabulary items to the learner's vocabulary bank. */
export function SaveVocabButton({ day, topic, items }: { day: number; topic: string; items: VocabItem[] }) {
  const { store } = useLearnerData();
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");

  const save = async () => {
    if (!store) return;
    setState("saving");
    try {
      for (const v of items) {
        await store.saveVocab({ word: v.phrase, meaningVi: v.meaningVi, definition: v.definition, partOfSpeech: v.partOfSpeech, example: v.example, collocations: v.collocations ?? [], topic, day });
      }
      setState("done");
    } catch {
      setState("error");
    }
  };

  return (
    <button onClick={save} disabled={!store || state === "saving" || state === "done"} className="rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-sm font-medium text-emerald-800 hover:bg-emerald-50 disabled:opacity-60">
      {state === "done" ? "Đã lưu vào sổ từ ✓" : state === "saving" ? "Đang lưu…" : state === "error" ? "Lỗi, thử lại" : `Lưu tất cả ${items.length} từ vào sổ từ`}
    </button>
  );
}
