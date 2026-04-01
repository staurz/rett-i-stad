import { describe, it, expect } from "vitest";
import {
  getAllCountries,
  getCountriesByRegion,
  getRegions,
  getDistractors,
  generateQuestions,
} from "@/lib/countries";

describe("getAllCountries", () => {
  it("returns all 195 countries", () => {
    expect(getAllCountries()).toHaveLength(195);
  });

  it("each country has required fields", () => {
    const countries = getAllCountries();
    for (const c of countries) {
      expect(c).toHaveProperty("code");
      expect(c).toHaveProperty("name");
      expect(c).toHaveProperty("capital");
      expect(c).toHaveProperty("region");
      expect(c).toHaveProperty("lat");
      expect(c).toHaveProperty("lng");
    }
  });
});

describe("getCountriesByRegion", () => {
  it("returns only European countries for Europe", () => {
    const european = getCountriesByRegion("Europe");
    expect(european.length).toBeGreaterThan(0);
    expect(european.every((c) => c.region === "Europe")).toBe(true);
  });
});

describe("getRegions", () => {
  it("returns all 6 regions", () => {
    const regions = getRegions();
    expect(regions).toContain("Africa");
    expect(regions).toContain("Asia");
    expect(regions).toContain("Europe");
    expect(regions).toContain("North America");
    expect(regions).toContain("South America");
    expect(regions).toContain("Oceania");
    expect(regions).toHaveLength(6);
  });
});

describe("getDistractors", () => {
  it("returns requested number of distractors", () => {
    const countries = getAllCountries();
    const target = countries.find((c) => c.code === "NO")!;
    const distractors = getDistractors(target, 3);
    expect(distractors).toHaveLength(3);
  });

  it("returns same-region distractors", () => {
    const countries = getAllCountries();
    const target = countries.find((c) => c.code === "NO")!;
    const distractors = getDistractors(target, 3);
    expect(distractors.every((d) => d.region === "Europe")).toBe(true);
  });

  it("does not include the target country", () => {
    const countries = getAllCountries();
    const target = countries.find((c) => c.code === "NO")!;
    const distractors = getDistractors(target, 3);
    expect(distractors.every((d) => d.code !== "NO")).toBe(true);
  });

  it("falls back to other regions if not enough in same region", () => {
    const countries = getAllCountries();
    const target = countries.find((c) => c.region === "Oceania")!;
    const distractors = getDistractors(target, 3);
    expect(distractors).toHaveLength(3);
  });
});

describe("generateQuestions", () => {
  it("generates correct number of questions", () => {
    const questions = generateQuestions({
      mode: "multiple-choice",
      region: "World",
      count: 10,
    });
    expect(questions).toHaveLength(10);
  });

  it("generates all questions for marathon mode", () => {
    const questions = generateQuestions({
      mode: "multiple-choice",
      region: "World",
      count: "all",
    });
    expect(questions).toHaveLength(195);
  });

  it("filters by region", () => {
    const questions = generateQuestions({
      mode: "multiple-choice",
      region: "Europe",
      count: 10,
    });
    expect(questions.every((q) => q.country.region === "Europe")).toBe(true);
  });

  it("assigns correct mode to questions", () => {
    const questions = generateQuestions({
      mode: "free-text",
      region: "World",
      count: 5,
    });
    expect(questions.every((q) => q.mode === "free-text")).toBe(true);
  });

  it("assigns random modes for mixed", () => {
    const questions = generateQuestions({
      mode: "mixed",
      region: "World",
      count: 20,
    });
    const modes = new Set(questions.map((q) => q.mode));
    expect(modes.size).toBeGreaterThan(1);
  });

  it("includes options for multiple-choice questions", () => {
    const questions = generateQuestions({
      mode: "multiple-choice",
      region: "World",
      count: 5,
    });
    for (const q of questions) {
      expect(q.options).toHaveLength(4);
      expect(q.options!.some((o) => o.code === q.country.code)).toBe(true);
    }
  });
});
