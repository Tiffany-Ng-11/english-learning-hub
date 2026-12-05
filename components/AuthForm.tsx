"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<{ kind: "error" | "info"; text: string } | null>(
    params.get("error") === "confirm" ? { kind: "error", text: "Link xác nhận không hợp lệ hoặc đã hết hạn." } : null,
  );
  const [busy, setBusy] = useState(false);
  const sb = getBrowserSupabase();
  const rawNext = params.get("next") ?? "/";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/";

  if (!sb) {
    return (
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold">Chưa kết nối Supabase</h1>
        <p className="mt-2 text-sm text-slate-600">
          Ứng dụng đang chạy ở chế độ thử, dữ liệu lưu trên trình duyệt. Thêm <code>NEXT_PUBLIC_SUPABASE_URL</code> và key vào <code>.env.local</code> để bật đăng nhập.
        </p>
        <Link href="/" className="mt-4 inline-block text-sm font-medium text-emerald-700 underline">
          Vào ứng dụng
        </Link>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      if (mode === "login") {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        // Full reload so the session cookie is picked up everywhere.
        window.location.href = next;
      } else {
        const { data, error } = await sb.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/confirm` },
        });
        if (error) throw error;
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload picks up the new session
        if (data.session) window.location.href = "/settings";
        else setMsg({ kind: "info", text: "Đã gửi email xác nhận. Hãy mở email và bấm vào link để kích hoạt tài khoản." });
      }
    } catch (err) {
      setMsg({ kind: "error", text: err instanceof Error ? err.message : String(err) });
    } finally {
      setBusy(false);
    }
  };

  const input = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none";
  return (
    <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="text-sm font-bold text-emerald-700">English Learning Hub</div>
      <h1 className="mt-1 text-xl font-bold">{mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}</h1>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <label className="block text-sm font-medium">
          Email
          <input type="email" required autoComplete="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          Mật khẩu
          <input type="password" required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} className={input} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {msg && <p className={`text-sm ${msg.kind === "error" ? "text-rose-600" : "text-emerald-700"}`}>{msg.text}</p>}
        <button disabled={busy} className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
          {busy ? "Đang xử lý…" : mode === "login" ? "Đăng nhập" : "Đăng ký"}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-600">
        {mode === "login" ? (
          <>Chưa có tài khoản? <Link href="/signup" className="font-medium text-emerald-700 underline">Đăng ký</Link></>
        ) : (
          <>Đã có tài khoản? <Link href="/login" className="font-medium text-emerald-700 underline">Đăng nhập</Link></>
        )}
      </p>
    </div>
  );
}
