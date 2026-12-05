/** Counts words the way learners expect: letters/digits with inner apostrophes or hyphens count as one word. */
export function countWords(text: string): number {
  const m = text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu);
  return m ? m.length : 0;
}

/** Simple speaking-rate indicator (words per minute). Not a pronunciation or fluency score. */
export function wordsPerMinute(words: number, seconds: number): number | null {
  if (seconds < 5 || words === 0) return null;
  return Math.round((words / seconds) * 60);
}

export type LengthStatus = "empty" | "short" | "ok" | "long";

export function lengthStatus(words: number, min: number, max?: number): LengthStatus {
  if (words === 0) return "empty";
  if (words < min) return "short";
  if (max && words > max) return "long";
  return "ok";
}
