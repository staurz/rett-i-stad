import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  getStats,
  saveGameResults,
  getBestScore,
  getMostMissed,
  clearStats,
} from "@/lib/storage";
import type { GameResults, Answer } from "@/lib/types";

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();

Object.defineProperty(globalThis, "localStorage", {
  value: localStorageMock,
  writable: true,
  configurable: true,
});

beforeEach(() => {
  localStorageMock.clear();
  // Also clear via the global reference in case jsdom's own localStorage is in use
  localStorage.clear();
});

const mockResults: GameResults = {
  settings: { mode: "multiple-choice", region: "Europe", count: 10 },
  answers: [
    {
      question: {
        country: { code: "NO", name: "Norway", capital: "Oslo", region: "Europe", lat: 59.91, lng: 10.75 },
        mode: "multiple-choice",
      },
      userAnswer: "Oslo",
      correct: true,
      score: 1000,
      revealed: false,
    },
    {
      question: {
        country: { code: "SE", name: "Sweden", capital: "Stockholm", region: "Europe", lat: 59.33, lng: 18.07 },
        mode: "multiple-choice",
      },
      userAnswer: "Helsinki",
      correct: false,
      score: 0,
      revealed: false,
    },
  ] as Answer[],
  totalScore: 1000,
  maxScore: 2000,
  timestamp: Date.now(),
};

describe("getStats", () => {
  it("returns default stats when empty", () => {
    const stats = getStats();
    expect(stats.gamesPlayed).toBe(0);
    expect(stats.bestScores).toEqual({});
    expect(stats.missedCapitals).toEqual({});
    expect(stats.lastResults).toBeNull();
  });
});

describe("saveGameResults", () => {
  it("increments games played", () => {
    saveGameResults(mockResults);
    expect(getStats().gamesPlayed).toBe(1);
  });

  it("saves last results", () => {
    saveGameResults(mockResults);
    expect(getStats().lastResults).toEqual(mockResults);
  });

  it("tracks missed capitals", () => {
    saveGameResults(mockResults);
    const stats = getStats();
    expect(stats.missedCapitals["SE"]).toBe(1);
    expect(stats.missedCapitals["NO"]).toBeUndefined();
  });

  it("updates best score if higher", () => {
    saveGameResults(mockResults);
    const key = "multiple-choice|Europe|10";
    expect(getStats().bestScores[key]).toBe(1000);
  });
});

describe("getBestScore", () => {
  it("returns 0 for unknown key", () => {
    expect(getBestScore("unknown")).toBe(0);
  });
});

describe("getMostMissed", () => {
  it("returns missed capitals sorted by count", () => {
    saveGameResults(mockResults);
    saveGameResults(mockResults);
    const missed = getMostMissed();
    expect(missed[0]).toEqual({ code: "SE", count: 2 });
  });
});

describe("clearStats", () => {
  it("resets all stats", () => {
    saveGameResults(mockResults);
    clearStats();
    expect(getStats().gamesPlayed).toBe(0);
  });
});
