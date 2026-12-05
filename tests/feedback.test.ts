import { describe, expect, it } from "vitest";
import { finalizeFeedback, type Feedback } from "@/lib/ai/feedback-schema";
import { mergeErrors } from "@/lib/database/error-merge";

const text = "I am work as a marketer. She work in a bank. I like cooking because it relax me.";

const raw = {
  overall_feedback: "Good job! Your ideas are clear.",
  strengths: ["Clear ideas"],
  errors: [
    { category: "grammar", original: "I am work as", corrected: "I work as", explanation_vi: "Không dùng 'am' với động từ thường." },
    { category: "grammar", original: "She work", corrected: "She works", explanation_vi: "He/she/it: thêm -s." },
    { category: "vocabulary", original: "this phrase is not in the text", corrected: "x", explanation_vi: "bịa" },
    { category: "grammar", original: "I like cooking", corrected: "I like cooking", explanation_vi: "không đổi" },
    { category: "pronunciation", original: "it relax me", corrected: "it relaxes me", explanation_vi: "phát âm" },
  ],
  acceptable_alternatives: [],
  corrected_version: "I work as a marketer. She works in a bank. I like cooking because it relaxes me.",
  natural_version: "I work in marketing.",
  practice_recommendation: "Practise he/she + verb-s.",
  next_exercise: "Write 3 sentences about a friend's job.",
};

describe("finalizeFeedback", () => {
  it("keeps real errors and drops hallucinated, unchanged and pronunciation items", () => {
    const f = finalizeFeedback(raw, text)!;
    expect(f).not.toBeNull();
    expect(f.errors.map((e) => e.original)).toEqual(["I am work as", "She work"]);
  });
  it("rejects malformed output", () => {
    expect(finalizeFeedback({ overall_feedback: "x" }, text)).toBeNull();
    expect(finalizeFeedback(null, text)).toBeNull();
    expect(finalizeFeedback({ ...raw, errors: [{ ...raw.errors[0], category: "spelling" }] }, text)).toBeNull();
  });
  it("trims overly long fields instead of failing", () => {
    const f = finalizeFeedback({ ...raw, strengths: Array(10).fill("good"), overall_feedback: "a".repeat(5000) }, text)!;
    expect(f.strengths).toHaveLength(6);
    expect(f.overall_feedback.length).toBeLessThanOrEqual(2000);
  });
});

describe("mergeErrors", () => {
  it("counts repeated mistakes and reopens mastered ones", () => {
    const f = finalizeFeedback(raw, text) as Feedback;
    let n = 0;
    const id = () => `id${++n}`;
    const first = mergeErrors([], f, 3, "writing", "2026-12-05T00:00:00Z", id);
    expect(first.created).toHaveLength(2);
    const existing = first.created.map((e) => (e.original === "She work" ? { ...e, mastery: "mastered" as const } : e));
    const second = mergeErrors(existing, f, 4, "writing", "2026-12-06T00:00:00Z", id);
    expect(second.created).toHaveLength(0);
    expect(second.updated.map((u) => u.occurrences)).toEqual([2, 2]);
    expect(second.updated.find((u) => u.original === "She work")!.mastery).toBe("improving");
  });
});

import { buildManualPrompt, extractJsonFromReply } from "@/lib/ai/manual-prompt";

describe("manual (no API key) flow", () => {
  const ctx = { day: 1, topic: "Introducing yourself", objective: "Introduce yourself", task: "Write 80 words about yourself." };
  it("builds a self-contained prompt with the learner text and JSON instructions", () => {
    const p = buildManualPrompt(ctx, { skill: "writing", text: "I am work in a bank.", minWords: 70, maxWords: 100 });
    expect(p).toContain("<learner_text>\nI am work in a bank.\n</learner_text>");
    expect(p).toContain('"explanation_vi"');
    expect(p).toContain("Target length: 70–100 words. The learner wrote 6 words.");
    const s = buildManualPrompt(ctx, { skill: "speaking", transcript: "hello", durationSeconds: 30 });
    expect(s).toContain("Do NOT comment on pronunciation");
  });
  it("extracts JSON from a pasted reply", () => {
    const reply = `Great work!\n\n**Mistakes**\n- ...\n\n\`\`\`json\n${JSON.stringify(raw)}\n\`\`\`\nGood luck!`;
    const f = finalizeFeedback(extractJsonFromReply(reply), text);
    expect(f?.errors.map((e) => e.original)).toEqual(["I am work as", "She work"]);
    expect(extractJsonFromReply(`Here it is:\n${JSON.stringify(raw)}`)).toEqual(raw);
    expect(extractJsonFromReply("no json here")).toBeNull();
  });
});
