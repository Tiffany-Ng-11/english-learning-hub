"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLearnerData } from "./LearnerDataProvider";

const NAV = [
  { href: "/", label: "Hôm nay" },
  { href: "/roadmap", label: "Lộ trình" },
  { href: "/vocabulary", label: "Từ vựng" },
  { href: "/errors", label: "Lỗi của tôi" },
  { href: "/resources", label: "Tài liệu" },
  { href: "/settings", label: "Hồ sơ" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { mode, email, signOut, error } = useLearnerData();
  const bare = pathname === "/login" || pathname === "/signup";

  if (bare) return <main className="flex min-h-full flex-1 items-center justify-center bg-slate-50 p-4">{children}</main>;

  return (
    <div className="flex min-h-full flex-1 flex-col bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/" className="text-lg font-bold text-emerald-700">
            English Learning Hub
          </Link>
          <nav className="order-last flex w-full gap-1 overflow-x-auto text-sm sm:order-none sm:w-auto sm:flex-1">
            {NAV.map((n) => {
              const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 font-medium ${active ? "bg-emerald-50 text-emerald-800" : "text-slate-600 hover:bg-slate-100"}`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            {mode === "local" ? (
              <span title="Chưa cấu hình Supabase: tiến độ chỉ lưu trên trình duyệt này.">Chế độ thử · lưu trên trình duyệt</span>
            ) : (
              <>
                {email && <span className="hidden sm:inline">{email}</span>}
                <button onClick={signOut} className="rounded-lg border border-slate-300 px-2 py-1 text-slate-700 hover:bg-slate-100">
                  Đăng xuất
                </button>
              </>
            )}
          </div>
        </div>
      </header>
      {error && (
        <div className="mx-auto mt-3 w-full max-w-5xl px-4">
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800">Lỗi lưu dữ liệu: {error}</div>
        </div>
      )}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
