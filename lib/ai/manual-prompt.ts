import { WRITING_SYSTEM, writingUserPrompt } from "@/prompts/writing-coach";
import { SPEAKING_SYSTEM, speakingUserPrompt } from "@/prompts/speaking-coach";
import { countWords, wordsPerMinute } from "@/lib/validation/text";

export interface LessonContext {
  day: number;
  topic: string;
  objective: string;
  task: string;
}

const JSON_SHAPE = `{
  "overall_feedback": "…",
  "strengths": ["…"],
  "errors": [
    { "category": "grammar | vocabulary | word_order | prepositions | articles | verb_tense | sentence_structure | fluency | comprehension",
      "original": "exact words copied from my text",
      "corrected": "…",
      "explanation_vi": "giải thích bằng tiếng Việt" }
  ],
  "acceptable_alternatives": ["…"],
  "corrected_version": "…",
  "natural_version": "…",
  "practice_recommendation": "…",
  "next_exercise": "…"
}`;

const OUTPUT_INSTRUCTIONS = `How to answer:
1. First, give me the feedback in a friendly, easy-to-read way (simple English, with Vietnamese explanations for each mistake).
2. Then, at the very end, repeat the same feedback as ONE JSON code block (\`\`\`json … \`\`\`) with exactly these keys, so I can save it in my learning app:
${JSON_SHAPE}
Use [] for empty lists. Do not add other keys.`;

/** A self-contained prompt the learner can paste into claude.ai (no API key needed). */
export function buildManualPrompt(
  ctx: LessonContext,
  input: { skill: "writing"; text: string; minWords: number; maxWords?: number } | { skill: "speaking"; transcript: string; durationSeconds?: number },
): string {
  if (input.skill === "writing") {
    return `${WRITING_SYSTEM}

${writingUserPrompt({ ...ctx, minWords: input.minWords, maxWords: input.maxWords, text: input.text, wordCount: countWords(input.text) })}

${OUTPUT_INSTRUCTIONS}`;
  }
  return `${SPEAKING_SYSTEM}

${speakingUserPrompt({
    ...ctx,
    transcript: input.transcript,
    durationSeconds: input.durationSeconds,
    wordsPerMinute: input.durationSeconds ? wordsPerMinute(countWords(input.transcript), input.durationSeconds) : null,
  })}

${OUTPUT_INSTRUCTIONS}`;
}

/** Finds the feedback JSON in a pasted Claude reply: a ```json block, else the last {...} that parses. */
export function extractJsonFromReply(reply: string): unknown | null {
  const blocks = [...reply.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)].map((m) => m[1]);
  for (const b of blocks.reverse()) {
    try {
      return JSON.parse(b);
    } catch {}
  }
  // No fenced block: try from each "{" that starts a line, last first.
  const starts = [...reply.matchAll(/(^|\n)\s*\{/g)].map((m) => m.index! + m[0].indexOf("{"));
  for (const s of starts.reverse()) {
    const end = reply.lastIndexOf("}");
    if (end > s) {
      try {
        return JSON.parse(reply.slice(s, end + 1));
      } catch {}
    }
  }
  return null;
}
