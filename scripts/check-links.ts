/**
 * Checks every resource URL and prints the result. It does NOT edit the library:
 * copy the date/status into data/resources/library.ts by hand after reviewing.
 *   npm run check-links
 */
import { RESOURCES } from "@/data/resources/library";

async function check(url: string): Promise<{ status: number | string; finalUrl?: string }> {
  try {
    const res = await fetch(url, { method: "GET", redirect: "follow", signal: AbortSignal.timeout(15000), headers: { "User-Agent": "Mozilla/5.0 (EnglishLearningHub link checker)" } });
    return { status: res.status, finalUrl: res.url };
  } catch (e) {
    return { status: e instanceof Error ? e.message : "error" };
  }
}

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  console.log(`Link check ${today}\n`);
  for (const r of RESOURCES) {
    const { status, finalUrl } = await check(r.url);
    const ok = typeof status === "number" && status >= 200 && status < 400;
    console.log(`${ok ? "OK  " : "FAIL"} ${String(status).padEnd(4)} ${r.id.padEnd(18)} ${r.url}${finalUrl && finalUrl !== r.url ? `  → ${finalUrl}` : ""}`);
  }
  console.log(`\nIf a link is OK, set lastCheckedAt: "${today}" and availabilityStatus: "available" in data/resources/library.ts.`);
  console.log("A 200 only means the page loads, not that it suits a specific lesson.");
}

main();
