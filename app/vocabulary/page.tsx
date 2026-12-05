"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLearnerData } from "@/components/LearnerDataProvider";
import { Card } from "@/components/ui/primitives";
import type { VocabEntry, VocabMastery } from "@/lib/database/types";

const MASTERY: { value: VocabMastery; label: string }[] = [
  { value: "new", label: "Mới" },
  { value: "learning", label: "Đang học" },
  { value: "familiar", label: "Quen" },
  { value: "mastered", label: "Đã thuộc" },
];

export default function VocabularyPage() {
  const { store, loading } = useLearnerData();
  const [items, setItems] = useState<VocabEntry[] | null>(null);
  const [filter, setFilter] = useState<VocabMastery | "all">("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    if (loading || !store) return;
    let alive = true;
    store.listVocab().then((xs) => alive && setItems(xs));
    return () => {
      alive = false;
    };
  }, [loading, store]);

  if (loading || items === null) return <p className="text-slate-500">Đang tải…</p>;

  const shown = items
    .filter((v) => filter === "all" || v.mastery === filter)
    .filter((v) => !q || (v.word + " " + v.meaningVi).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (a.day ?? 0) - (b.day ?? 0));

  const setMastery = async (id: string, m: VocabMastery) => {
    await store?.setVocabMastery(id, m);
    setItems((xs) => xs!.map((x) => (x.id === id ? { ...x, mastery: m } : x)));
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Sổ từ vựng</h1>
        <p className="mt-1 text-sm text-slate-600">Ưu tiên cụm từ và collocation. Bấm “Lưu vào sổ từ” trong bài học để thêm. Đã lưu {items.length} mục.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm từ…" className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
        {[{ value: "all", label: "Tất cả" } as const, ...MASTERY].map((m) => (
          <button key={m.value} onClick={() => setFilter(m.value)} className={`rounded-lg px-3 py-1.5 text-sm ${filter === m.value ? "bg-emerald-600 text-white" : "border border-slate-300 bg-white"}`}>
            {m.label}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <Card>
          <p className="text-sm text-slate-600">
            Chưa có từ nào. Mở <Link href="/lessons/1" className="text-sky-700 underline">Day 1</Link> và bấm “Lưu tất cả vào sổ từ”.
          </p>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {shown.map((v) => (
            <Card key={v.id}>
              <div className="flex items-baseline justify-between gap-2">
                <div className="text-base font-semibold">{v.word}</div>
                <div className="text-xs text-slate-500">{v.partOfSpeech}</div>
              </div>
              <div className="text-sm">{v.meaningVi}</div>
              <div className="text-xs text-slate-500">{v.definition}</div>
              <p className="mt-1 text-sm italic">{v.example}</p>
              {v.collocations.length > 0 && <p className="mt-1 text-xs text-slate-600">Collocations: {v.collocations.join(", ")}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-1">
                {MASTERY.map((m) => (
                  <button key={m.value} onClick={() => setMastery(v.id, m.value)} className={`rounded px-2 py-0.5 text-xs ${v.mastery === m.value ? "bg-emerald-100 text-emerald-800" : "text-slate-500 hover:bg-slate-100"}`}>
                    {m.label}
                  </button>
                ))}
                {v.day && (
                  <Link href={`/lessons/${v.day}`} className="ml-auto text-xs text-sky-700 underline">
                    Day {v.day}
                  </Link>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
