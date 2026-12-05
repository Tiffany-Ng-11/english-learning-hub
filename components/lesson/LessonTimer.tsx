"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LESSON_SECONDS, formatClock, segmentAt } from "@/lib/curriculum/timer";
import { SKILL_LABEL_VI } from "@/lib/curriculum/types";
import { useLearnerData } from "../LearnerDataProvider";
import { ProgressBar } from "../ui/primitives";
import { ClientOnly } from "../ui/ClientOnly";

interface TimerState {
  elapsed: number; // seconds accumulated before the current run
  runningSince: number | null; // epoch ms
  logged: number; // seconds already saved as study time
}

const keyFor = (day: number) => `elh:timer:${day}`;

function load(day: number): TimerState {
  try {
    const raw = localStorage.getItem(keyFor(day));
    if (raw) return JSON.parse(raw) as TimerState;
  } catch {}
  return { elapsed: 0, runningSince: null, logged: 0 };
}

const totalOf = (s: TimerState, now: number) => s.elapsed + (s.runningSince ? (now - s.runningSince) / 1000 : 0);

/** 45-minute lesson timer with pause/resume. State survives reloads; study time is saved on pause. */
export function LessonTimer({ day }: { day: number }) {
  return (
    <ClientOnly fallback={<div className="h-28 animate-pulse rounded-xl bg-slate-100" />}>
      <TimerInner key={day} day={day} />
    </ClientOnly>
  );
}

function TimerInner({ day }: { day: number }) {
  const { logStudyTime } = useLearnerData();
  const [state, setState] = useState<TimerState>(() => load(day));
  const [now, setNow] = useState(() => Date.now());
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);


  const persist = useCallback(
    (s: TimerState) => {
      setState(s);
      localStorage.setItem(keyFor(day), JSON.stringify(s));
    },
    [day],
  );

  const flush = useCallback(
    (s: TimerState) => {
      const total = Math.floor(totalOf(s, Date.now()));
      const pending = total - s.logged;
      if (pending >= 5) {
        void logStudyTime(day, pending);
        return { ...s, logged: total };
      }
      return s;
    },
    [day, logStudyTime],
  );

  useEffect(() => {
    if (!state.runningSince) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [state.runningSince]);

  // Save time when leaving the page while the timer runs.
  useEffect(() => {
    const onHide = () => {
      const s = stateRef.current;
      if (s.runningSince) persist(flush(s));
    };
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      onHide();
    };
  }, [flush, persist]);

  const total = totalOf(state, now);
  const running = state.runningSince !== null;
  const seg = segmentAt(total);
  const finished = total >= LESSON_SECONDS;

  const start = () => {
    setNow(Date.now());
    persist({ ...state, runningSince: Date.now() });
  };
  const pause = () => {
    const t = Date.now();
    persist(flush({ ...state, elapsed: totalOf(state, t), runningSince: null }));
  };
  const reset = () => {
    if (running) flush(state); // save the time studied so far before clearing
    persist({ elapsed: 0, runningSince: null, logged: 0 });
  };

  return (
    <div>
      <div className="flex items-end justify-between">
        <div>
          <div className="font-mono text-4xl font-bold tabular-nums text-slate-900">{formatClock(LESSON_SECONDS - total)}</div>
          <div className="text-xs text-slate-500">
            {finished ? "Đã đủ 45 phút" : seg ? `Đang ở: ${SKILL_LABEL_VI[seg.item]} · còn ${formatClock(seg.remainingInSegment)}` : ""}
          </div>
        </div>
        <div className="text-right text-xs text-slate-500">Đã học {formatClock(total)}</div>
      </div>
      <div className="mt-3">
        <ProgressBar value={(total / LESSON_SECONDS) * 100} label="Thời gian học" />
      </div>
      <div className="mt-3 flex gap-2">
        {running ? (
          <button onClick={pause} className="flex-1 rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600">
            Tạm dừng
          </button>
        ) : (
          <button onClick={start} className="flex-1 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
            {total > 0 ? "Tiếp tục" : "Bắt đầu"}
          </button>
        )}
        <button onClick={reset} className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50" title="Đặt lại đồng hồ (thời gian đã lưu vẫn giữ)">
          Đặt lại
        </button>
      </div>
    </div>
  );
}
