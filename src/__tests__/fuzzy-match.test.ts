import { describe, it, expect } from "vitest";
import { levenshteinDistance, fuzzyScore } from "@/lib/fuzzy-match";

describe("levenshteinDistance", () => {
  it("returns 0 for identical strings", () => {
    expect(levenshteinDistance("oslo", "oslo")).toBe(0);
  });

  it("returns string length for empty comparison", () => {
    expect(levenshteinDistance("oslo", "")).toBe(4);
  });

  it("handles single character difference", () => {
    expect(levenshteinDistance("oslo", "osla")).toBe(1);
  });

  it("handles transposition", () => {
    expect(levenshteinDistance("oslo", "olso")).toBe(2);
  });

  it("handles longer strings", () => {
    expect(levenshteinDistance("antananarivo", "antanarivo")).toBe(2);
  });
});

describe("fuzzyScore", () => {
  it("returns 1000 for exact match (case-insensitive)", () => {
    expect(fuzzyScore("Oslo", "oslo")).toBe(1000);
  });

  it("returns 1000 for exact match with extra whitespace", () => {
    expect(fuzzyScore("Oslo", "  oslo  ")).toBe(1000);
  });

  it("returns 500 for close match (1-2 edit distance)", () => {
    expect(fuzzyScore("Antananarivo", "antanarivo")).toBe(500);
  });

  it("returns 0 for distant match (>2 edit distance)", () => {
    expect(fuzzyScore("Antananarivo", "paris")).toBe(0);
  });

  it("returns 0 for empty input", () => {
    expect(fuzzyScore("Oslo", "")).toBe(0);
  });
});
