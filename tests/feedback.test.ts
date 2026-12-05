import { describe, expect, it } from "vitest";
import { parseClaudeReply, extractJsonFromReply, tutorReviewSchema } from "@/lib/tutor/review";
import { buildTutorPrompt } from "@/lib/tutor/prompt";
import { mergeErrors } from "@/lib/database/error-merge";

const text = "I am work as a marketer. She work in a bank. I like cooking because it relax me.";

const json = {
  overall_feedback: "Good job! Your ideas are clear.",
  strengths: ["Clear ideas"],
  errors: [
    { category: "grammar", original: "I am work as", corrected: "I work as", explanation_vi: "Không dùng 'am' với động từ thường." },
    { category: "grammar", original: "She work", corrected: "She works", explanation_vi: "He/she/it: thêm -s." },
    { category: "vocabulary", original: "this phrase is not in the text", corrected: "x", explanation_vi: "bịa" },
    { category: "grammar", original: "I like cooking", corrected: "I like cooking", explanation_vi: "không đổi" },
    { category: "pronunciation", original: "it relax me", corrected: "it relaxes me", explanation_vi: "phát âm" },
    { category: "spelling", original: "marketer", corrected: "marketer", explanation_vi: "loại lạ" },
  ],
  corrected_version: "I work as a marketer. She works in a bank. I like cooking because it relaxes me.",
  natural_version: "I work in marketing.",
  practice_recommendation: "Practise he/she + verb-s.",
  next_exercise: "Write 3 sentences about a friend's job.",
};
const reply = `Great work! Here are your mistakes…\n\n\`\`\`json\n${JSON.stringify(json, null, 2)}\n\`\`\``;

describe("parseClaudeReply", () => {
  it("pre-fills corrected version, feedback text and only real mistakes", () => {
    const { review, foundJson, dropped } = parseClaudeReply(reply, text);
    expect(foundJson).toBe(true);
    expect(review.source).toBe("claude_chat_manual");
    expect(review.mistakes.map((m) => m.original)).toEqual(["I am work as", "She work"]);
    expect(dropped).toBe(4);
    expect(review.correctedVersion).toContain("She works");
    expect(review.tutorFeedback).toBe("Great work! Here are your mistakes…");
    expect(review.tutorFeedback).not.toContain("```");
    expect(review.nextExercise).toContain("friend");
    expect(tutorReviewSchema.safeParse(review).success).toBe(true);
  });
  it("falls back to saving the whole reply as feedback when there is no JSON", () => {
    const { review, foundJson } = parseClaudeReply("Nice! 'She work' → 'She works'.", text);
    expect(foundJson).toBe(false);
    expect(review.tutorFeedback).toContain("She works");
    expect(review.mistakes).toEqual([]);
  });
  it("uses the JSON summary when the reply is only a JSON block", () => {
    const { review } = parseClaudeReply("```json\n" + JSON.stringify(json) + "\n```", text);
    expect(review.tutorFeedback).toContain("Good job!");
    expect(review.tutorFeedback).toContain("Clear ideas");
  });
  it("finds an unfenced JSON object", () => {
    expect(extractJsonFromReply('Here:\n{"a": 1}')).toEqual({ a: 1 });
    expect(extractJsonFromReply("no json")).toBeNull();
  });
});

describe("tutorReviewSchema", () => {
  it("rejects pronunciation mistakes and empty corrections", () => {
    const base = { source: "claude_chat_manual", correctedVersion: "", tutorFeedback: "x", learningNotes: "", nextExercise: "" } as const;
    expect(tutorReviewSchema.safeParse({ ...base, mistakes: [{ category: "pronunciation", original: "a", corrected: "b", explanation: "" }] }).success).toBe(false);
    expect(tutorReviewSchema.safeParse({ ...base, mistakes: [{ category: "grammar", original: "a", corrected: " ", explanation: "" }] }).success).toBe(false);
    expect(tutorReviewSchema.safeParse({ ...base, source: "api", mistakes: [] }).success).toBe(false);
  });
});

describe("mergeErrors", () => {
  it("counts repeated mistakes, reopens mastered ones and links the submission", () => {
    const { review } = parseClaudeReply(reply, text);
    let n = 0;
    const id = () => `id${++n}`;
    const first = mergeErrors([], review.mistakes, review.nextExercise, 3, "writing", "sub1", "2026-12-05T00:00:00Z", id);
    expect(first.created).toHaveLength(2);
    expect(first.created[0].submissionId).toBe("sub1");
    const existing = first.created.map((e) => (e.original === "She work" ? { ...e, mastery: "mastered" as const } : e));
    const second = mergeErrors(existing, review.mistakes, "", 4, "writing", "sub2", "2026-12-06T00:00:00Z", id);
    expect(second.created).toHaveLength(0);
    expect(second.updated.map((u) => u.occurrences)).toEqual([2, 2]);
    expect(second.updated.find((u) => u.original === "She work")!.mastery).toBe("improving");
  });
});

describe("buildTutorPrompt", () => {
  const ctx = { day: 1, topic: "Introducing yourself", objective: "Introduce yourself clearly", task: "Write 80 words about yourself." };
  it("writing prompt has level, objective, exercise, answer and correction instructions", () => {
    const p = buildTutorPrompt("A2", ctx, { skill: "writing", text, minWords: 80 });
    expect(p).toContain("CEFR A2");
    expect(p).toContain("Today's learning objective: Introduce yourself clearly");
    expect(p).toContain("Write 80 words about yourself.");
    expect(p).toContain(text);
    expect(p).toContain("Explain each mistake in Vietnamese");
    expect(p).toContain("```json");
  });
  it("speaking prompt says the transcript cannot be used to judge pronunciation", () => {
    const p = buildTutorPrompt("B1", ctx, { skill: "speaking", transcript: "I am Thie", durationSeconds: 30 });
    expect(p).toContain("CEFR B1");
    expect(p).toContain("Do NOT comment on pronunciation");
    expect(p).toContain("<my_transcript>\nI am Thie\n</my_transcript>");
    expect(p).toContain("30 seconds");
  });
});
