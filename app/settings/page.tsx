"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLearnerData, DEFAULT_TZ } from "@/components/LearnerDataProvider";
import { Card } from "@/components/ui/primitives";
import { CEFR_LEVELS, type LearnerProfile } from "@/lib/database/types";
import { profileSchema } from "@/lib/database/validation";
import { addDays, localDate } from "@/lib/progress/stats";

function nextMonday(today: string): string {
  const dow = new Date(today + "T00:00:00Z").getUTCDay(); // 0 = Sunday
  const delta = dow === 1 ? 0 : (8 - dow) % 7;
  return addDays(today, delta);
}

const TIMEZONES = ["Asia/Ho_Chi_Minh", "Asia/Bangkok", "Asia/Singapore", "Asia/Tokyo", "Australia/Sydney", "Europe/London", "Europe/Berlin", "America/New_York", "America/Los_Angeles", "UTC"];

function defaultProfile(): LearnerProfile {
  const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone || DEFAULT_TZ;
  return {
    displayName: "",
    startingLevel: "A2",
    currentLevel: "A2",
    dailyMinutes: 45,
    learningGoal: "Practical English for everyday life and professional communication.",
    startDate: nextMonday(localDate(new Date(), browserTz)),
    timezone: browserTz,
  };
}

export default function SettingsPage() {
  const { loading, profile } = useLearnerData();
  if (loading) return <p className="text-slate-500">Đang tải…</p>;
  return <ProfileForm key={profile ? "existing" : "new"} />;
}

function ProfileForm() {
  const { profile, saveProfile, mode } = useLearnerData();
  const router = useRouter();
  const [form, setForm] = useState<LearnerProfile>(() => profile ?? defaultProfile());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof LearnerProfile>(k: K, v: LearnerProfile[K]) => {
    setForm({ ...form, [k]: v });
    setSaved(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = profileSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const first = !profile;
      await saveProfile(parsed.data);
      setSaved(true);
      if (first) router.push("/");
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : String(err) });
    } finally {
      setSaving(false);
    }
  };

  const input = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none";
  const tzOptions = TIMEZONES.includes(form.timezone) ? TIMEZONES : [form.timezone, ...TIMEZONES];

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900">Hồ sơ học tập</h1>
      {mode === "local" && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Đang ở chế độ thử: hồ sơ và tiến độ chỉ lưu trên trình duyệt này. Khi kết nối Supabase, dữ liệu sẽ lưu theo tài khoản.
        </p>
      )}
      <Card>
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-medium">
            Tên hiển thị
            <input className={input} value={form.displayName} onChange={(e) => set("displayName", e.target.value)} />
            {errors.displayName && <span className="text-xs text-rose-600">{errors.displayName}</span>}
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm font-medium">
              Trình độ ban đầu (tự đánh giá)
              <select className={input} value={form.startingLevel} onChange={(e) => set("startingLevel", e.target.value as LearnerProfile["startingLevel"])}>
                {CEFR_LEVELS.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium">
              Trình độ hiện tại
              <select className={input} value={form.currentLevel} onChange={(e) => set("currentLevel", e.target.value as LearnerProfile["currentLevel"])}>
                {CEFR_LEVELS.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
          </div>
          <p className="-mt-2 text-xs text-slate-500">Trình độ tự đánh giá chỉ là giả định ban đầu; bài kiểm tra xếp lớp sẽ có ở Phase 5.</p>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm font-medium">
              Ngày bắt đầu (Day 1)
              <input type="date" className={input} value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
              {errors.startDate && <span className="text-xs text-rose-600">{errors.startDate}</span>}
            </label>
            <label className="block text-sm font-medium">
              Phút học mỗi ngày
              <input type="number" min={10} max={240} className={input} value={form.dailyMinutes} onChange={(e) => set("dailyMinutes", Number(e.target.value))} />
              {errors.dailyMinutes && <span className="text-xs text-rose-600">{errors.dailyMinutes}</span>}
            </label>
          </div>
          <p className="-mt-2 text-xs text-slate-500">Nên chọn Thứ Hai để khớp với cấu trúc tuần (Thứ Hai: chủ đề mới … Chủ Nhật: ôn tập).</p>
          <label className="block text-sm font-medium">
            Múi giờ
            <select className={input} value={form.timezone} onChange={(e) => set("timezone", e.target.value)}>
              {tzOptions.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Mục tiêu học
            <textarea className={input} rows={3} value={form.learningGoal} onChange={(e) => set("learningGoal", e.target.value)} />
            {errors.learningGoal && <span className="text-xs text-rose-600">{errors.learningGoal}</span>}
          </label>
          {errors.form && <p className="text-sm text-rose-600">{errors.form}</p>}
          <div className="flex items-center gap-3">
            <button disabled={saving} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
              {saving ? "Đang lưu…" : profile ? "Lưu thay đổi" : "Lưu và bắt đầu"}
            </button>
            {saved && <span className="text-sm text-emerald-700">Đã lưu ✓</span>}
          </div>
        </form>
      </Card>
    </div>
  );
}
