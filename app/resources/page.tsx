import { allResources } from "@/lib/resources";
import { Badge, Card } from "@/components/ui/primitives";

export const metadata = { title: "Thư viện tài liệu · English Learning Hub" };

export default function ResourcesPage() {
  const resources = allResources();
  const byId = new Map(resources.map((r) => [r.id, r]));
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Thư viện tài liệu</h1>
        <p className="mt-1 text-sm text-slate-600">
          Các link lấy từ bản kế hoạch của bạn. Chúng <strong>chưa được kiểm tra tự động</strong>: trạng thái và ngày kiểm tra sẽ cập nhật khi chạy
          <code className="mx-1 rounded bg-slate-100 px-1">npm run check-links</code>. Trình độ và thời lượng là ước tính. Muốn thay link, sửa file
          <code className="mx-1 rounded bg-slate-100 px-1">data/resources/library.ts</code>.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {resources.map((r) => (
          <Card key={r.id}>
            <a href={r.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-sky-700 underline">
              {r.title}
            </a>
            <div className="mt-1 text-sm text-slate-600">{r.provider}</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {r.skills.map((s) => (
                <Badge key={s} tone="blue">{s}</Badge>
              ))}
              <Badge>{r.cefrLevel}</Badge>
              <Badge>~{r.estimatedMinutes} phút</Badge>
              <Badge tone={r.availabilityStatus === "available" ? "green" : r.availabilityStatus === "unavailable" ? "red" : "amber"}>
                {r.availabilityStatus === "unverified" ? "chưa kiểm tra" : r.availabilityStatus}
              </Badge>
            </div>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 text-xs text-slate-500">
              <dt>URL</dt>
              <dd className="break-all">{r.url}</dd>
              <dt>Chủ đề</dt>
              <dd>{r.tags.join(", ")}</dd>
              <dt>Kiểm tra lần cuối</dt>
              <dd>{r.lastCheckedAt ?? "chưa có"}</dd>
              <dt>Nguồn thay thế</dt>
              <dd>{r.alternativeId ? byId.get(r.alternativeId)?.title : "—"}</dd>
            </dl>
          </Card>
        ))}
      </div>
    </div>
  );
}
