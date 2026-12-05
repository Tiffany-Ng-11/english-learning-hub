import { z } from "zod";
import { isAiConfigured } from "@/lib/ai/client";
import { FeedbackError, generateFeedback } from "@/lib/ai/feedback";
import { getLesson } from "@/lib/curriculum/build";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getServerSupabase } from "@/lib/supabase/server";
import { countWords } from "@/lib/validation/text";
import { WRITING_SYSTEM, writingUserPrompt } from "@/prompts/writing-coach";
import { SPEAKING_SYSTEM, speakingUserPrompt } from "@/prompts/speaking-coach";

const bodySchema = z.discriminatedUnion("skill", [
  z.object({
    skill: z.literal("writing"),
    day: z.number().int().min(1).max(182),
    text: z.string().trim().min(1).max(4000),
    minWords: z.number().int().min(1).max(1000),
    maxWords: z.number().int().min(1).max(2000).optional(),
  }),
  z.object({
    skill: z.literal("speaking"),
    day: z.number().int().min(1).max(182),
    transcript: z.string().trim().min(1).max(4000),
    durationSeconds: z.number().min(0).max(600).optional(),
  }),
]);

/** POST /api/ai-feedback – structured AI feedback on a writing text or a speaking transcript. */
export async function POST(request: Request) {
  if (!isAiConfigured()) return Response.json({ error: "Chưa cấu hình AI (ANTHROPIC_API_KEY)." }, { status: 503 });

  // Only signed-in learners may spend AI credits. In trial mode (no Supabase) this requires an explicit opt-in.
  if (isSupabaseConfigured) {
    const sb = await getServerSupabase();
    const { data } = (await sb?.auth.getClaims()) ?? { data: null };
    if (!data?.claims?.sub) return Response.json({ error: "Bạn cần đăng nhập." }, { status: 401 });
  } else if (process.env.AI_ALLOW_ANONYMOUS !== "true") {
    return Response.json({ error: "Chế độ thử: đặt AI_ALLOW_ANONYMOUS=true trên máy của bạn để bật AI." }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  const b = parsed.data;

  // Lesson context comes from the server-side curriculum, not from the browser.
  const lesson = getLesson(b.day)!;
  const d = lesson.detail;
  const task =
    b.skill === "writing"
      ? (d?.writing.prompt ?? lesson.activities.writing.task)
      : (d?.speaking.prompts.join(" ") ?? lesson.activities.speaking.task);

  try {
    const feedback =
      b.skill === "writing"
        ? await generateFeedback({
            system: WRITING_SYSTEM,
            user: writingUserPrompt({ day: b.day, topic: lesson.title, objective: lesson.objective, task, minWords: b.minWords, maxWords: b.maxWords, text: b.text, wordCount: countWords(b.text) }),
            learnerText: b.text,
          })
        : await generateFeedback({
            system: SPEAKING_SYSTEM,
            user: speakingUserPrompt({
              day: b.day,
              topic: lesson.title,
              objective: lesson.objective,
              task,
              transcript: b.transcript,
              durationSeconds: b.durationSeconds,
              wordsPerMinute: b.durationSeconds ? Math.round((countWords(b.transcript) / b.durationSeconds) * 60) : null,
            }),
            learnerText: b.transcript,
          });
    return Response.json({ feedback });
  } catch (e) {
    if (e instanceof FeedbackError) return Response.json({ error: e.message }, { status: e.status });
    console.error("ai-feedback failed", e);
    return Response.json({ error: "Có lỗi khi tạo nhận xét." }, { status: 500 });
  }
}
