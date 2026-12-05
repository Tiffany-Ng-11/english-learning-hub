import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { AI_MODEL, getAnthropic } from "./client";
import { feedbackOutputSchema, finalizeFeedback, type Feedback } from "./feedback-schema";

export class FeedbackError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

/**
 * One structured-output request. The schema is enforced by the API and parsed by the SDK,
 * then re-validated and sanitized here before anything is returned for saving.
 */
export async function generateFeedback(args: { system: string; user: string; learnerText: string }): Promise<Feedback> {
  let response;
  try {
    response = await getAnthropic().beta.messages.parse({
      model: AI_MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: betaZodOutputFormat(feedbackOutputSchema) },
      system: [{ type: "text", text: args.system, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: args.user }],
    });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) throw new FeedbackError("API key không hợp lệ.", 500);
    if (e instanceof Anthropic.RateLimitError) throw new FeedbackError("AI đang quá tải, hãy thử lại sau ít phút.", 429);
    if (e instanceof Anthropic.BadRequestError) throw new FeedbackError(`Yêu cầu không hợp lệ: ${e.message}`, 400);
    if (e instanceof Anthropic.APIError) throw new FeedbackError(`Lỗi từ AI (${e.status}).`, 502);
    if (e instanceof Anthropic.AnthropicError) throw new FeedbackError("AI trả về nhận xét sai định dạng, hãy thử lại.", 502);
    throw e;
  }

  if (response.stop_reason === "refusal") throw new FeedbackError("AI không thể nhận xét nội dung này.", 422);
  if (response.stop_reason === "max_tokens") throw new FeedbackError("Nhận xét bị cắt ngắn, hãy thử lại.", 502);

  const feedback = finalizeFeedback(response.parsed_output, args.learnerText);
  if (!feedback) throw new FeedbackError("AI trả về nhận xét sai định dạng, hãy thử lại.", 502);
  return feedback;
}
