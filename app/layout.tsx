import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { LearnerDataProvider } from "@/components/LearnerDataProvider";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin", "vietnamese"] });

export const metadata: Metadata = {
  title: "English Learning Hub",
  description: "Lộ trình 6 tháng, 45 phút mỗi ngày: Nghe, Nói, Đọc, Viết.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col text-slate-800">
        <LearnerDataProvider>
          <AppShell>{children}</AppShell>
        </LearnerDataProvider>
      </body>
    </html>
  );
}
