import { getResources } from "@/lib/resources";
import { Badge } from "../ui/primitives";

const STATUS_VI = {
  unverified: { label: "Chưa kiểm tra link", tone: "amber" },
  available: { label: "Link hoạt động", tone: "green" },
  unavailable: { label: "Link lỗi", tone: "red" },
  replaced: { label: "Đã thay link", tone: "blue" },
} as const;

export function ResourceLinks({ ids, topic }: { ids: string[]; topic: string }) {
  const resources = getResources(ids);
  if (resources.length === 0) return null;
  return (
    <div className="mt-3">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Nguồn tham khảo</div>
      <p className="mt-0.5 text-xs text-slate-500">
        Đây là trang thư viện chung, không phải bài cụ thể. Hãy tìm một bài ngắn về chủ đề “{topic}”.
      </p>
      <ul className="mt-2 space-y-2">
        {resources.map((r) => {
          const st = STATUS_VI[r.availabilityStatus];
          return (
            <li key={r.id} className="flex flex-wrap items-center gap-2 text-sm">
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="font-medium text-sky-700 underline hover:text-sky-900">
                {r.title}
              </a>
              <span className="text-xs text-slate-500">
                {r.provider} · {r.cefrLevel} · ~{r.estimatedMinutes} phút
              </span>
              <Badge tone={st.tone}>{st.label}</Badge>
              <span className="text-xs text-slate-400">Kiểm tra lần cuối: {r.lastCheckedAt ?? "chưa có"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
