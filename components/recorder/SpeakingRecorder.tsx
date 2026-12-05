"use client";

import { useEffect, useRef, useState } from "react";
import { formatClock } from "@/lib/curriculum/timer";
import { countWords, wordsPerMinute } from "@/lib/validation/text";
import { useLearnerData } from "../LearnerDataProvider";
import { ClientOnly } from "../ui/ClientOnly";
import { useSubmissions } from "../lesson/useSubmissions";
import type { Submission } from "@/lib/database/types";
import { CopyTutorPrompt } from "../tutor/CopyTutorPrompt";
import { SaveClaudeFeedback } from "../tutor/SaveClaudeFeedback";
import { TutorReviewPanel } from "../tutor/TutorReviewPanel";
import { CompleteActivityButton } from "../lesson/CompleteActivityButton";
import type { LessonContext } from "@/lib/tutor/prompt";
import { getSpeechRecognition, pickAudioMimeType, type SpeechRecognitionLike } from "./speech-recognition";

interface Props {
  day: number;
  ctx: LessonContext;
  prepSeconds: number;
  targetSeconds: number;
}

const MAX_SECONDS = 5 * 60;

type Phase = "idle" | "prep" | "recording" | "recorded";

export function SpeakingRecorder(props: Props) {
  return (
    <ClientOnly fallback={<div className="h-32 animate-pulse rounded-xl bg-slate-100" />}>
      <Recorder key={props.day} {...props} />
    </ClientOnly>
  );
}

function Recorder({ day, ctx, prepSeconds, targetSeconds }: Props) {
  const { audioUrl, store } = useLearnerData();
  const { items, add, patch, error: saveError, ready } = useSubmissions(day, "speaking");
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState(0); // prep countdown or recording seconds
  const [blob, setBlob] = useState<Blob | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [useStt, setUseStt] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const recRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sttRef = useRef<SpeechRecognitionLike | null>(null);
  const startedAt = useRef(0);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const canRecord = typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
  const SR = getSpeechRecognition();

  const clearTick = () => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = null;
  };

  // Clean up on unmount.
  useEffect(
    () => () => {
      clearTick();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      sttRef.current?.stop();
    },
    [],
  );
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);

  const startPrep = () => {
    setError(null);
    setPhase("prep");
    setCount(prepSeconds);
    clearTick();
    tickRef.current = setInterval(() => {
      setCount((c) => {
        if (c <= 1) {
          clearTick();
          void startRecording();
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  };

  const startRecording = async () => {
    clearTick();
    setError(null);
    setSaved(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = pickAudioMimeType();
      const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
      rec.onstop = () => {
        const b = new Blob(chunks, { type: rec.mimeType || mimeType || "audio/webm" });
        setBlob(b);
        setUrl(URL.createObjectURL(b));
        setDuration(Math.round((Date.now() - startedAt.current) / 1000));
        stream.getTracks().forEach((t) => t.stop());
        setPhase("recorded");
      };
      recRef.current = rec;
      setTranscript("");
      setInterim("");
      rec.start();
      startedAt.current = Date.now();
      setPhase("recording");
      setCount(0);
      tickRef.current = setInterval(() => {
        const s = Math.floor((Date.now() - startedAt.current) / 1000);
        setCount(s);
        if (s >= MAX_SECONDS) stopRecording();
      }, 250);

      if (useStt && SR) {
        const stt = new SR();
        stt.lang = "en-US";
        stt.continuous = true;
        stt.interimResults = true;
        stt.onresult = (e) => {
          let finals = "";
          let partial = "";
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const r = e.results[i];
            if (r.isFinal) finals += r[0].transcript + " ";
            else partial += r[0].transcript;
          }
          if (finals) setTranscript((t) => (t + " " + finals).replace(/\s+/g, " ").trimStart());
          setInterim(partial);
        };
        stt.onerror = (e) => e.error !== "no-speech" && e.error !== "aborted" && setError(`Nhận dạng giọng nói lỗi: ${e.error}`);
        stt.onend = () => setInterim("");
        stt.start();
        sttRef.current = stt;
      }
    } catch (e) {
      setPhase("idle");
      setError(
        e instanceof DOMException && e.name === "NotAllowedError"
          ? "Trình duyệt chưa cho phép dùng micro. Hãy bật quyền micro cho trang này rồi thử lại."
          : `Không bật được micro: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  };

  function stopRecording() {
    clearTick();
    sttRef.current?.stop();
    sttRef.current = null;
    if (recRef.current?.state === "recording") recRef.current.stop();
  }

  const reset = () => {
    setBlob(null);
    setUrl(null);
    setTranscript("");
    setSaved(false);
    setPhase("idle");
  };

  const save = async () => {
    if (!blob) return;
    setSaving(true);
    const s = await add({ audio: blob, transcript: transcript.trim() || null, originalContent: JSON.stringify({ durationSeconds: duration }) });
    setSaving(false);
    if (s) setSaved(true);
  };

  const words = countWords(transcript);
  const wpm = wordsPerMinute(words, duration);

  if (!canRecord) {
    return <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Trình duyệt này không hỗ trợ ghi âm. Hãy dùng Chrome, Edge, Firefox hoặc Safari bản mới, hoặc tự ghi âm bằng điện thoại.</p>;
  }

  return (
    <div className="space-y-3 rounded-xl border border-violet-200 bg-violet-50/40 p-3">
      {phase === "idle" && (
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={startPrep} className="rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-violet-700">
            Chuẩn bị {formatClock(prepSeconds)} rồi ghi âm
          </button>
          <button onClick={startRecording} className="rounded-lg border border-violet-300 bg-white px-3 py-1.5 text-sm font-medium text-violet-800 hover:bg-violet-50">
            ● Ghi âm ngay
          </button>
          {SR && (
            <label className="flex items-center gap-1.5 text-xs text-slate-600">
              <input type="checkbox" checked={useStt} onChange={(e) => setUseStt(e.target.checked)} className="accent-violet-600" />
              Tạo transcript tự động (tùy chọn)
            </label>
          )}
        </div>
      )}
      {phase === "idle" && SR && useStt && (
        <p className="text-xs text-slate-500">
          Transcript dùng tính năng nhận dạng giọng nói có sẵn của trình duyệt (miễn phí). Trên Chrome, âm thanh được gửi tới máy chủ của Google để chuyển thành chữ. Nếu không muốn, hãy tắt và tự gõ transcript.
        </p>
      )}
      {phase === "idle" && !SR && <p className="text-xs text-slate-500">Trình duyệt này không có nhận dạng giọng nói. Bạn có thể tự gõ transcript sau khi ghi âm.</p>}

      {phase === "prep" && (
        <div className="flex items-center gap-3">
          <span className="font-mono text-2xl font-bold tabular-nums text-violet-800">{formatClock(count)}</span>
          <span className="text-sm text-slate-600">Thời gian chuẩn bị: ghi 3–5 từ khóa, đừng viết cả bài.</span>
          <button onClick={startRecording} className="ml-auto rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-semibold text-white">
            Bắt đầu nói
          </button>
        </div>
      )}

      {phase === "recording" && (
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="h-3 w-3 animate-pulse rounded-full bg-rose-600" aria-hidden />
            <span className="font-mono text-2xl font-bold tabular-nums">{formatClock(count)}</span>
            <span className="text-xs text-slate-500">mục tiêu ~{formatClock(targetSeconds)} · tối đa 5 phút</span>
            <button onClick={stopRecording} className="ml-auto rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-semibold text-white">
              ■ Dừng
            </button>
          </div>
          {useStt && SR && (
            <p className="min-h-6 text-sm text-slate-700">
              {transcript} <span className="text-slate-400">{interim}</span>
            </p>
          )}
        </div>
      )}

      {phase === "recorded" && url && (
        <div className="space-y-2">
          <div className="text-xs font-medium text-slate-600">Listen to My Recording</div>
          <audio controls src={url} className="w-full" aria-label="Listen to my recording" />
          <label className="block text-sm font-medium text-slate-700">
            Transcript {useStt && SR ? "(tự động, có thể sửa)" : "(tự gõ nếu muốn)"}
            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm font-normal"
              placeholder="What did you say?"
            />
          </label>
          <p className="text-xs text-slate-500">
            Thời lượng {formatClock(duration)}
            {words > 0 && ` · ${words} từ`}
            {wpm && ` · khoảng ${wpm} từ/phút`}. Đây chỉ là chỉ số tham khảo về độ trôi chảy; app chưa đánh giá phát âm.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={save} disabled={saving || saved || !ready} className="rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50">
              {saving ? "Đang lưu…" : saved ? "Đã lưu ✓" : "Lưu bản ghi"}
            </button>
            <button onClick={reset} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
              Ghi lại
            </button>
          </div>
        </div>
      )}

      <CompleteActivityButton day={day} item="speaking" />

      {(error || saveError) && <p className="text-sm text-rose-600">{error ?? `Không lưu được: ${saveError}`}</p>}

      {items.length > 0 && (
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Bản ghi đã lưu ({items.length})</div>
          <ul className="mt-1 space-y-2">
            {items
              .slice()
              .reverse()
              .map((s) => (
                <SavedRecording
                  key={s.id}
                  day={day}
                  ctx={ctx}
                  sub={s}
                  getUrl={audioUrl}
                  onTranscript={async (t) => {
                    await store?.setTranscript(s.id, t);
                    patch(s.id, { transcript: t });
                  }}
                  onPatch={(p) => patch(s.id, p)}
                />
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function SavedRecording({
  day,
  ctx,
  sub,
  getUrl,
  onTranscript,
  onPatch,
}: {
  day: number;
  ctx: LessonContext;
  sub: Submission;
  getUrl: (p: string) => Promise<string | null>;
  onTranscript: (t: string) => Promise<void>;
  onPatch: (p: Partial<Submission>) => void;
}) {
  const { createdAt, transcript, audioPath } = sub;
  let durationSeconds: number | undefined;
  try {
    durationSeconds = JSON.parse(sub.originalContent ?? "{}").durationSeconds;
  } catch {}
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [draft, setDraft] = useState("");
  const [tErr, setTErr] = useState<string | null>(null);

  const load = async () => {
    if (!audioPath) return;
    try {
      const u = await getUrl(audioPath);
      if (u) setSrc(u);
      else setFailed(true);
    } catch {
      setFailed(true);
    }
  };
  useEffect(() => () => void (src?.startsWith("blob:") && URL.revokeObjectURL(src)), [src]);

  return (
    <li className="rounded-lg border border-slate-200 bg-white p-2 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-slate-600">{new Date(createdAt).toLocaleString("vi-VN")}</span>
        {audioPath && !src && !failed && (
          <button onClick={load} className="text-xs font-medium text-violet-700 underline">
            Listen to My Recording
          </button>
        )}
        {failed && <span className="text-xs text-rose-600">Không mở được file ghi âm</span>}
      </div>
      {src && <audio controls autoPlay src={src} className="mt-1 w-full" />}
      {transcript && !sub.review && <p className="mt-1 text-slate-700">“{transcript}”</p>}
      <div className="mt-2">
        {sub.review ? (
          <TutorReviewPanel review={sub.review} original={transcript ?? ""} originalLabel="Transcript của bạn" reviewedAt={sub.reviewedAt} />
        ) : transcript ? (
          <div className="space-y-2">
            <CopyTutorPrompt ctx={ctx} input={{ skill: "speaking", transcript, durationSeconds }} />
            <SaveClaudeFeedback day={day} skill="speaking" submissionId={sub.id} learnerText={transcript} onSaved={(review, reviewedAt) => onPatch({ review, reviewedAt, status: "reviewed" })} />
            <p className="text-xs text-slate-500">Claude chỉ đọc transcript, không nghe được giọng bạn, nên nhận xét không đánh giá phát âm.</p>
          </div>
        ) : (
          <div className="space-y-1">
            <label className="block text-xs text-slate-600">
              Thêm transcript (tự gõ lại những gì bạn nói) để nhờ Claude Chat nhận xét:
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm" placeholder="What did you say?" />
            </label>
            <button
              disabled={!draft.trim()}
              onClick={() => {
                setTErr(null);
                onTranscript(draft.trim()).catch((e) => setTErr(e instanceof Error ? e.message : String(e)));
              }}
              className="rounded-lg border border-violet-300 bg-white px-3 py-1 text-xs font-medium text-violet-800 disabled:opacity-50"
            >
              Lưu transcript
            </button>
            {tErr && <p className="text-xs text-rose-600">{tErr}</p>}
          </div>
        )}
      </div>
    </li>
  );
}
