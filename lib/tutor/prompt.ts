import { WRITING_RULES, writingTask } from "@/prompts/writing-coach";
import { SPEAKING_RULES, speakingTask } from "@/prompts/speaking-coach";
import { countWords, wordsPerMinute } from "@/lib/validation/text";

/** Lesson facts that go into the tutor prompt. The task text comes from the curriculum. */
export interface LessonContext {
  day: number;
  topic: string;
  objective: string;
  task: string;
}

export type PromptInput =
  | { skill: "writing"; text: string; minWords: number; maxWords?: number }
  | { skill: "speaking"; transcript: string; durationSeconds?: number };

const JSON_SHAPE = `{
  "overall_feedback": "…",
  "strengths": ["…"],
  "errors": [
    { "category": "grammar | vocabulary | word_order | prepositions | articles | verb_tense | sentence_structure | fluency | comprehension",
      "original": "exact words copied from my text",
      "corrected": "…",
      "explanation_vi": "giải thích bằng tiếng Việt" }
  ],
  "corrected_version": "…",
  "natural_version": "…",
  "practice_recommendation": "…",
  "next_exercise": "…"
}`;

const ANSWER_FORMAT = `How to answer:
1. First, give me friendly, easy-to-read feedback: what I did well, my mistakes (original → corrected, with a short Vietnamese explanation for each), a corrected version of my whole answer that keeps my own words, and one short practice exercise.
2. Then, at the very end, repeat the same feedback as ONE JSON code block (\`\`\`json … \`\`\`) with exactly these keys, so I can save it in my learning tracker:
${JSON_SHAPE}
Use [] for empty lists. Do not add other keys.`;

/**
 * A complete, self-contained prompt for the learner to paste into Claude Chat themselves.
 * The app never sends it anywhere.
 */
export function buildTutorPrompt(level: string, ctx: LessonContext, input: PromptInput): string {
  const learner = `About me: I am a Vietnamese adult learning English. My current level is about CEFR ${level}.`;
  if (input.skill === "writing") {
    return [
      WRITING_RULES,
      learner,
      writingTask({ ...ctx, minWords: input.minWords, maxWords: input.maxWords, text: input.text, wordCount: countWords(input.text) }),
      ANSWER_FORMAT,
    ].join("\n\n");
  }
  return [
    SPEAKING_RULES,
    learner,
    speakingTask({
      ...ctx,
      transcript: input.transcript,
      durationSeconds: input.durationSeconds,
      wordsPerMinute: input.durationSeconds ? wordsPerMinute(countWords(input.transcript), input.durationSeconds) : null,
    }),
    ANSWER_FORMAT,
  ].join("\n\n");
}
