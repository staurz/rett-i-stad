import { describe, it, expect } from "vitest";
import {
  scoreMultipleChoice,
  scoreFreeText,
  scoreMapPin,
  scoreFlagQuiz,
} from "@/lib/scoring";

describe("scoreMultipleChoice", () => {
  it("returns 1000 for correct answer", () => {
    expect(scoreMultipleChoice("Oslo", "Oslo")).toBe(1000);
  });

  it("returns 0 for wrong answer", () => {
    expect(scoreMultipleChoice("Oslo", "Stockholm")).toBe(0);
  });
});

describe("scoreFreeText", () => {
  it("returns 1000 for exact match", () => {
    expect(scoreFreeText("Oslo", "oslo")).toBe(1000);
  });

  it("returns 500 for close match", () => {
    expect(scoreFreeText("Antananarivo", "antanarivo")).toBe(500);
  });

  it("returns 0 for wrong answer", () => {
    expect(scoreFreeText("Oslo", "paris")).toBe(0);
  });
});

describe("scoreMapPin", () => {
  it("returns 1000 for exact location", () => {
    expect(scoreMapPin(0)).toBe(1000);
  });

  it("returns ~500 for 150km away", () => {
    expect(scoreMapPin(150)).toBe(500);
  });

  it("returns 0 for 300km away", () => {
    expect(scoreMapPin(300)).toBe(0);
  });

  it("returns 0 for beyond 300km", () => {
    expect(scoreMapPin(500)).toBe(0);
  });

  it("scales linearly", () => {
    expect(scoreMapPin(100)).toBe(667);
  });
});

describe("scoreFlagQuiz", () => {
  it("returns 1000 for correct answer", () => {
    expect(scoreFlagQuiz("NO", "NO")).toBe(1000);
  });

  it("returns 0 for wrong answer", () => {
    expect(scoreFlagQuiz("NO", "SE")).toBe(0);
  });
});
