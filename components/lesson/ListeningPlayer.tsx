"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * Plays an ORIGINAL practice script with the browser's built-in speech synthesis.
 * This is a machine voice for practice, not a native-speaker recording.
 */
export function ListeningPlayer({ script }: { script: { speaker: string; text: string }[] }) {
  const supported = useSyncExternalStore(noop, () => "speechSynthesis" in window, () => false);
  const [speaking, setSpeaking] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [plays, setPlays] = useState(0);
  const [rate, setRate] = useState(0.9);

  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  const play = () => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const voices = synth.getVoices().filter((v) => v.lang.startsWith("en"));
    const speakers = [...new Set(script.map((l) => l.speaker))];
    script.forEach((line, i) => {
      const u = new SpeechSynthesisUtterance(line.text);
      u.lang = "en-US";
      u.rate = rate;
      const idx = speakers.indexOf(line.speaker);
      if (voices.length > 1) u.voice = voices[idx % voices.length];
      else u.pitch = idx % 2 === 0 ? 1 : 1.25;
      if (i === script.length - 1) u.onend = () => setSpeaking(false);
      synth.speak(u);
    });
    setSpeaking(true);
    setPlays((p) => p + 1);
  };

  const stop = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  return (
    <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3">
      {supported ? (
        <div className="flex flex-wrap items-center gap-2">
          {speaking ? (
            <button onClick={stop} className="rounded-lg bg-slate-700 px-3 py-1.5 text-sm font-semibold text-white">
              ■ Dừng
            </button>
          ) : (
            <button onClick={play} className="rounded-lg bg-sky-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-sky-700">
              ▶ Nghe
            </button>
          )}
          <label className="flex items-center gap-1 text-xs text-slate-600">
            Tốc độ
            <select value={rate} onChange={(e) => setRate(Number(e.target.value))} className="rounded border border-slate-300 bg-white px-1 py-0.5">
              <option value={0.75}>Chậm</option>
              <option value={0.9}>Vừa</option>
              <option value={1}>Bình thường</option>
            </select>
          </label>
          <span className="text-xs text-slate-500">Đã nghe {plays} lần</span>
        </div>
      ) : (
        <p className="text-sm text-slate-600">Trình duyệt này không hỗ trợ đọc văn bản. Hãy đọc to transcript bên dưới hoặc dùng nguồn nghe bên ngoài.</p>
      )}
      <p className="mt-2 text-xs text-slate-500">Giọng đọc máy của trình duyệt, dùng để luyện tập. Lần đầu hãy nghe mà không xem transcript.</p>
      <button onClick={() => setShowTranscript((s) => !s)} className="mt-2 text-sm font-medium text-sky-700 underline">
        {showTranscript ? "Ẩn transcript" : "Xem transcript"}
      </button>
      {showTranscript && (
        <div className="mt-2 space-y-1 rounded-lg bg-white p-3 text-sm">
          {script.map((l, i) => (
            <p key={i}>
              <span className="font-semibold">{l.speaker}:</span> {l.text}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
