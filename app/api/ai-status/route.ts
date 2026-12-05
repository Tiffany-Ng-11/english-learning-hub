import { connection } from "next/server";
import { isAiConfigured } from "@/lib/ai/client";

/** Lets the UI know whether AI feedback is available (never exposes the key). */
export async function GET() {
  await connection(); // evaluate at request time, not at build time
  return Response.json({ enabled: isAiConfigured() });
}
