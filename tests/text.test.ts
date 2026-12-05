import { describe, expect, it } from "vitest";
import { countWords, lengthStatus, wordsPerMinute } from "@/lib/validation/text";

describe("countWords", () => {
  it("counts words, contractions and hyphenated words once", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("   ")).toBe(0);
    expect(countWords("I'm from Da Nang.")).toBe(4);
    expect(countWords("She's a hard-working nurse, isn't she?")).toBe(6);
    expect(countWords("I am 27 years old.\nI live in Hà Nội.")).toBe(10);
  });
});

describe("lengthStatus", () => {
  it("compares against the target range", () => {
    expect(lengthStatus(0, 70, 100)).toBe("empty");
    expect(lengthStatus(50, 70, 100)).toBe("short");
    expect(lengthStatus(80, 70, 100)).toBe("ok");
    expect(lengthStatus(120, 70, 100)).toBe("long");
    expect(lengthStatus(500, 70)).toBe("ok");
  });
});

describe("wordsPerMinute", () => {
  it("returns null for too-short samples", () => {
    expect(wordsPerMinute(10, 3)).toBeNull();
    expect(wordsPerMinute(0, 60)).toBeNull();
    expect(wordsPerMinute(90, 60)).toBe(90);
  });
});
