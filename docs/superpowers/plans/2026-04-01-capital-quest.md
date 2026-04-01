# Capital Quest Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-first geo guessing game for learning world capitals and flags, with four game modes, gradient scoring, and localStorage persistence.

**Architecture:** Next.js App Router with all game logic running client-side. Pure functions handle scoring, fuzzy matching, and distance calculations. A custom React hook manages game state. Game settings flow via URL search params; results persist in localStorage. Leaflet map loaded via dynamic import to avoid SSR issues.

**Tech Stack:** Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui, react-leaflet + leaflet, flag-icons (SVG), Vitest, localStorage

---

## File Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout: fonts, metadata, header/footer
│   ├── page.tsx                # Home page: play button, best scores
│   ├── globals.css             # Tailwind directives + pink theme CSS vars
│   ├── play/
│   │   ├── page.tsx            # Game setup: mode, region, count selection
│   │   └── game/
│   │       └── page.tsx        # Game screen: question routing + state
│   ├── results/
│   │   └── page.tsx            # Round results: score breakdown, retry
│   └── stats/
│       └── page.tsx            # Overall stats from localStorage
├── components/
│   ├── ui/                     # shadcn/ui components (button, card, input, etc.)
│   ├── game/
│   │   ├── multiple-choice.tsx # 4-option capital quiz
│   │   ├── free-text-input.tsx # Typed capital answer
│   │   ├── map-pin.tsx         # Leaflet click-to-guess
│   │   ├── flag-quiz.tsx       # Flag → country multiple choice
│   │   ├── question-header.tsx # Country name + SVG flag display
│   │   ├── reveal-button.tsx   # "Show answer" for 0 points
│   │   ├── score-display.tsx   # Points earned animation
│   │   └── progress-bar.tsx    # Question X of Y
│   ├── map/
│   │   └── game-map.tsx        # Leaflet wrapper (dynamic import, no SSR)
│   └── layout/
│       ├── header.tsx          # App header with nav
│       └── footer.tsx          # "Made for Ida" footer
├── data/
│   └── countries.json          # Static dataset: 195 countries
├── lib/
│   ├── countries.ts            # Data access: getByRegion, getDistractors, shuffle
│   ├── scoring.ts              # Score calculation for all 4 modes
│   ├── fuzzy-match.ts          # Levenshtein distance implementation
│   ├── distance.ts             # Haversine formula for map pin km
│   ├── storage.ts              # localStorage read/write wrapper
│   ├── game-engine.ts          # useGameState hook: questions, answers, progress
│   └── types.ts                # All TypeScript types/interfaces
└── __tests__/
    ├── scoring.test.ts
    ├── fuzzy-match.test.ts
    ├── distance.test.ts
    ├── countries.test.ts
    └── storage.test.ts
```

---

## Types (reference for all tasks)

```typescript
// src/lib/types.ts

export interface Country {
  code: string;        // ISO 3166-1 alpha-2 (e.g., "NO")
  name: string;        // "Norway"
  capital: string;     // "Oslo"
  region: Region;      // "Europe"
  lat: number;         // Capital latitude
  lng: number;         // Capital longitude
}

export type Region = "Africa" | "Asia" | "Europe" | "North America" | "South America" | "Oceania";

export type GameMode = "multiple-choice" | "free-text" | "map-pin" | "flag-quiz" | "mixed";

export type QuestionMode = "multiple-choice" | "free-text" | "map-pin" | "flag-quiz";

export interface GameSettings {
  mode: GameMode;
  region: Region | "World";
  count: number | "all";
}

export interface Question {
  country: Country;
  mode: QuestionMode;          // Resolved mode (no "mixed")
  options?: Country[];         // For multiple-choice and flag-quiz (4 items)
}

export interface Answer {
  question: Question;
  userAnswer: string | { lat: number; lng: number } | null; // null = revealed
  correct: boolean;
  score: number;               // 0-1000
  distanceKm?: number;         // Map pin only
  revealed: boolean;
}

export interface GameResults {
  settings: GameSettings;
  answers: Answer[];
  totalScore: number;
  maxScore: number;
  timestamp: number;
}

export interface StoredStats {
  bestScores: Record<string, number>;    // key: "mode|region|count" → best total score
  missedCapitals: Record<string, number>; // key: country code → times missed
  gamesPlayed: number;
  lastResults: GameResults | null;        // For results page to read
}
```

---

## Task 1: Project Scaffolding

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `components.json`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`

- [ ] **Step 1: Create Next.js project**

```bash
cd /mnt/c/Dev/idageoguessr
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

Select defaults when prompted. This creates the full Next.js scaffold.

- [ ] **Step 2: Install dependencies**

```bash
npm install react-leaflet leaflet flag-icons lucide-react
npm install -D @types/leaflet vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom
```

- [ ] **Step 3: Initialize shadcn/ui**

```bash
npx shadcn@latest init
```

When prompted:
- Style: Default
- Base color: Slate
- CSS variables: Yes

- [ ] **Step 4: Add shadcn/ui components we need**

```bash
npx shadcn@latest add button card input progress badge dialog
```

- [ ] **Step 5: Configure pink theme in globals.css**

Replace the `:root` CSS variables in `src/app/globals.css` with a pink accent theme:

```css
@import "tailwindcss";
@import "flag-icons/css/flag-icons.min.css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-background: oklch(1 0 0);
  --color-foreground: oklch(0.145 0 0);
  --color-card: oklch(1 0 0);
  --color-card-foreground: oklch(0.145 0 0);
  --color-popover: oklch(1 0 0);
  --color-popover-foreground: oklch(0.145 0 0);
  --color-primary: oklch(0.65 0.2 350);          /* Pink */
  --color-primary-foreground: oklch(0.98 0.01 350);
  --color-secondary: oklch(0.97 0.01 350);
  --color-secondary-foreground: oklch(0.205 0 0);
  --color-muted: oklch(0.97 0.01 350);
  --color-muted-foreground: oklch(0.556 0 0);
  --color-accent: oklch(0.93 0.04 350);
  --color-accent-foreground: oklch(0.205 0 0);
  --color-destructive: oklch(0.577 0.245 27.325);
  --color-destructive-foreground: oklch(0.577 0.245 27.325);
  --color-border: oklch(0.922 0.01 350);
  --color-input: oklch(0.922 0.01 350);
  --color-ring: oklch(0.65 0.2 350);             /* Pink ring */
  --color-chart-1: oklch(0.65 0.2 350);
  --color-chart-2: oklch(0.6 0.18 340);
  --color-chart-3: oklch(0.55 0.16 330);
  --color-chart-4: oklch(0.7 0.15 10);
  --color-chart-5: oklch(0.75 0.12 20);
  --color-sidebar-background: oklch(0.985 0 0);
  --color-sidebar-foreground: oklch(0.145 0 0);
  --color-sidebar-primary: oklch(0.65 0.2 350);
  --color-sidebar-primary-foreground: oklch(0.98 0.01 350);
  --color-sidebar-accent: oklch(0.93 0.04 350);
  --color-sidebar-accent-foreground: oklch(0.205 0 0);
  --color-sidebar-border: oklch(0.922 0.01 350);
  --color-sidebar-ring: oklch(0.65 0.2 350);
  --radius: 0.625rem;
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}

.correct-pin-icon {
  filter: hue-rotate(120deg);
}
```

- [ ] **Step 6: Create Vitest config**

Create `vitest.config.ts`:

```typescript
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: [],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

- [ ] **Step 7: Add test script to package.json**

Add to `scripts` in `package.json`:

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 8: Initialize git and commit**

```bash
git init
git add -A
git commit -m "chore: scaffold Next.js project with Tailwind, shadcn/ui, Leaflet, flag-icons"
```

---

## Task 2: Types and Data

**Files:**
- Create: `src/lib/types.ts`, `src/data/countries.json`

- [ ] **Step 1: Create types file**

Create `src/lib/types.ts` with the full types defined in the reference section above.

- [ ] **Step 2: Create countries.json**

Create `src/data/countries.json` with ALL 195 UN-recognized countries. Each entry:

```json
[
  {
    "code": "AF",
    "name": "Afghanistan",
    "capital": "Kabul",
    "region": "Asia",
    "lat": 34.5281,
    "lng": 69.1723
  },
  {
    "code": "AL",
    "name": "Albania",
    "capital": "Tirana",
    "region": "Europe",
    "lat": 41.3275,
    "lng": 19.8189
  }
]
```

**Region mapping (UN geoscheme):**
- **Africa** — all African countries (54)
- **Asia** — all Asian countries including Middle East (48)
- **Europe** — all European countries including Russia, Turkey (44)
- **North America** — US, Canada, Mexico, Central America, Caribbean (23)
- **South America** — all South American countries (12)
- **Oceania** — Australia, NZ, Pacific Islands (14)

The `code` field is ISO 3166-1 alpha-2 (lowercase version used for flag-icons CSS class `fi fi-{code.toLowerCase()}`).

Source data from REST Countries API during development, verify coordinates point to capital cities (not country centroids).

- [ ] **Step 3: Commit**

```bash
git add src/lib/types.ts src/data/countries.json
git commit -m "feat: add TypeScript types and country dataset (195 countries)"
```

---

## Task 3: Pure Logic — Distance Calculation

**Files:**
- Create: `src/lib/distance.ts`, `src/__tests__/distance.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/__tests__/distance.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import { haversineDistance } from "@/lib/distance";

describe("haversineDistance", () => {
  it("returns 0 for same point", () => {
    expect(haversineDistance(59.91, 10.75, 59.91, 10.75)).toBe(0);
  });

  it("calculates Oslo to Stockholm (~420km)", () => {
    const dist = haversineDistance(59.9139, 10.7522, 59.3293, 18.0686);
    expect(dist).toBeGreaterThan(400);
    expect(dist).toBeLessThan(440);
  });

  it("calculates London to Paris (~340km)", () => {
    const dist = haversineDistance(51.5074, -0.1278, 48.8566, 2.3522);
    expect(dist).toBeGreaterThan(330);
    expect(dist).toBeLessThan(350);
  });

  it("calculates long distance: Tokyo to New York (~10,800km)", () => {
    const dist = haversineDistance(35.6762, 139.6503, 40.7128, -74.006);
    expect(dist).toBeGreaterThan(10700);
    expect(dist).toBeLessThan(10900);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/__tests__/distance.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement haversine distance**

Create `src/lib/distance.ts`:

```typescript
const EARTH_RADIUS_KM = 6371;

export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(EARTH_RADIUS_KM * c);
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run src/__tests__/distance.test.ts
```

Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/distance.ts src/__tests__/distance.test.ts
git commit -m "feat: add haversine distance calculation with tests"
```

---

## Task 4: Pure Logic — Fuzzy Matching

**Files:**
- Create: `src/lib/fuzzy-match.ts`, `src/__tests__/fuzzy-match.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/__tests__/fuzzy-match.test.ts`:

```typescript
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
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/__tests__/fuzzy-match.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement fuzzy matching**

Create `src/lib/fuzzy-match.ts`:

```typescript
export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0)
  );

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }

  return dp[m][n];
}

export function fuzzyScore(correct: string, input: string): number {
  const normalizedCorrect = correct.trim().toLowerCase();
  const normalizedInput = input.trim().toLowerCase();

  if (!normalizedInput) return 0;
  if (normalizedCorrect === normalizedInput) return 1000;

  const distance = levenshteinDistance(normalizedCorrect, normalizedInput);
  if (distance <= 2) return 500;

  return 0;
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run src/__tests__/fuzzy-match.test.ts
```

Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/fuzzy-match.ts src/__tests__/fuzzy-match.test.ts
git commit -m "feat: add Levenshtein fuzzy matching with tests"
```

---

## Task 5: Pure Logic — Scoring

**Files:**
- Create: `src/lib/scoring.ts`, `src/__tests__/scoring.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/__tests__/scoring.test.ts`:

```typescript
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
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/__tests__/scoring.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement scoring functions**

Create `src/lib/scoring.ts`:

```typescript
import { fuzzyScore } from "./fuzzy-match";

const MAX_SCORE = 1000;
const MAX_DISTANCE_KM = 300;

export function scoreMultipleChoice(
  correctCapital: string,
  selectedCapital: string
): number {
  return correctCapital === selectedCapital ? MAX_SCORE : 0;
}

export function scoreFreeText(
  correctCapital: string,
  userInput: string
): number {
  return fuzzyScore(correctCapital, userInput);
}

export function scoreMapPin(distanceKm: number): number {
  if (distanceKm >= MAX_DISTANCE_KM) return 0;
  return Math.round(MAX_SCORE * (1 - distanceKm / MAX_DISTANCE_KM));
}

export function scoreFlagQuiz(
  correctCode: string,
  selectedCode: string
): number {
  return correctCode === selectedCode ? MAX_SCORE : 0;
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run src/__tests__/scoring.test.ts
```

Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/scoring.ts src/__tests__/scoring.test.ts
git commit -m "feat: add unified scoring system for all game modes"
```

---

## Task 6: Data Access Helpers

**Files:**
- Create: `src/lib/countries.ts`, `src/__tests__/countries.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/__tests__/countries.test.ts`:

```typescript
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
    // Oceania has ~14 countries, so requesting 3 should work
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
    // With 20 questions and 4 modes, very likely to have at least 2 different modes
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
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/__tests__/countries.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement data access helpers**

Create `src/lib/countries.ts`:

```typescript
import countriesData from "@/data/countries.json";
import type { Country, Region, GameSettings, Question, QuestionMode } from "./types";

const countries: Country[] = countriesData as Country[];

const QUESTION_MODES: QuestionMode[] = [
  "multiple-choice",
  "free-text",
  "map-pin",
  "flag-quiz",
];

export function getAllCountries(): Country[] {
  return countries;
}

export function getCountriesByRegion(region: Region): Country[] {
  return countries.filter((c) => c.region === region);
}

export function getRegions(): Region[] {
  return ["Africa", "Asia", "Europe", "North America", "South America", "Oceania"];
}

function shuffle<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function getDistractors(target: Country, count: number): Country[] {
  const sameRegion = countries.filter(
    (c) => c.region === target.region && c.code !== target.code
  );

  let pool = shuffle(sameRegion);

  // Fall back to other regions if not enough
  if (pool.length < count) {
    const others = countries.filter(
      (c) => c.region !== target.region && c.code !== target.code
    );
    pool = [...pool, ...shuffle(others)];
  }

  return pool.slice(0, count);
}

function buildOptions(target: Country): Country[] {
  const distractors = getDistractors(target, 3);
  const options = shuffle([target, ...distractors]);
  return options;
}

export function generateQuestions(settings: GameSettings): Question[] {
  const pool =
    settings.region === "World"
      ? getAllCountries()
      : getCountriesByRegion(settings.region);

  const shuffled = shuffle(pool);
  const selected =
    settings.count === "all" ? shuffled : shuffled.slice(0, settings.count);

  return selected.map((country) => {
    const mode: QuestionMode =
      settings.mode === "mixed"
        ? QUESTION_MODES[Math.floor(Math.random() * QUESTION_MODES.length)]
        : (settings.mode as QuestionMode);

    const needsOptions = mode === "multiple-choice" || mode === "flag-quiz";

    return {
      country,
      mode,
      options: needsOptions ? buildOptions(country) : undefined,
    };
  });
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run src/__tests__/countries.test.ts
```

Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/countries.ts src/__tests__/countries.test.ts
git commit -m "feat: add country data helpers with region filtering and question generation"
```

---

## Task 7: localStorage Persistence

**Files:**
- Create: `src/lib/storage.ts`, `src/__tests__/storage.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/__tests__/storage.test.ts`:

```typescript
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

Object.defineProperty(globalThis, "localStorage", { value: localStorageMock });

beforeEach(() => {
  localStorageMock.clear();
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
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/__tests__/storage.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement storage**

Create `src/lib/storage.ts`:

```typescript
import type { GameResults, StoredStats } from "./types";

const STORAGE_KEY = "capital-quest-stats";

const DEFAULT_STATS: StoredStats = {
  bestScores: {},
  missedCapitals: {},
  gamesPlayed: 0,
  lastResults: null,
};

export function getStats(): StoredStats {
  if (typeof window === "undefined") return DEFAULT_STATS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { ...DEFAULT_STATS };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

function saveStats(stats: StoredStats): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
}

export function saveGameResults(results: GameResults): void {
  const stats = getStats();

  stats.gamesPlayed += 1;
  stats.lastResults = results;

  // Update best score
  const key = `${results.settings.mode}|${results.settings.region}|${results.settings.count}`;
  const currentBest = stats.bestScores[key] ?? 0;
  if (results.totalScore > currentBest) {
    stats.bestScores[key] = results.totalScore;
  }

  // Track missed capitals
  for (const answer of results.answers) {
    if (!answer.correct) {
      const code = answer.question.country.code;
      stats.missedCapitals[code] = (stats.missedCapitals[code] ?? 0) + 1;
    }
  }

  saveStats(stats);
}

export function getBestScore(key: string): number {
  return getStats().bestScores[key] ?? 0;
}

export function getMostMissed(): Array<{ code: string; count: number }> {
  const stats = getStats();
  return Object.entries(stats.missedCapitals)
    .map(([code, count]) => ({ code, count }))
    .sort((a, b) => b.count - a.count);
}

export function clearStats(): void {
  saveStats({ ...DEFAULT_STATS });
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run src/__tests__/storage.test.ts
```

Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/storage.ts src/__tests__/storage.test.ts
git commit -m "feat: add localStorage persistence for scores and stats"
```

---

## Task 8: Layout Shell — Header, Footer, Root Layout

**Files:**
- Create: `src/components/layout/header.tsx`, `src/components/layout/footer.tsx`
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Create header component**

Create `src/components/layout/header.tsx`:

```tsx
"use client";

import Link from "next/link";
import { Globe } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/play", label: "Play" },
  { href: "/stats", label: "Stats" },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <Globe className="h-5 w-5 text-primary" />
          <span>Capital Quest</span>
        </Link>
        <nav className="flex gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "px-3 py-2 text-sm rounded-md transition-colors",
                pathname === item.href
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: Create footer component**

Create `src/components/layout/footer.tsx`:

```tsx
export function Footer() {
  return (
    <footer className="border-t py-4 text-center text-sm text-muted-foreground">
      Made for Ida
    </footer>
  );
}
```

- [ ] **Step 3: Update root layout**

Replace `src/app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Capital Quest",
  description: "Learn world capitals with a fun quiz game",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} flex min-h-svh flex-col`}>
        <Header />
        <main className="container mx-auto flex-1 px-4 py-6">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
```

- [ ] **Step 4: Verify the app runs**

```bash
npm run dev
```

Open http://localhost:3000 — should see header with "Capital Quest", footer with "Made for Ida", pink-accented nav.

- [ ] **Step 5: Commit**

```bash
git add src/components/layout/ src/app/layout.tsx
git commit -m "feat: add app shell with header, footer, and pink theme"
```

---

## Task 9: Home Page

**Files:**
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Build home page**

Replace `src/app/page.tsx`:

```tsx
"use client";

import Link from "next/link";
import { Globe, MapPin, Flag, Keyboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { getStats } from "@/lib/storage";
import type { StoredStats } from "@/lib/types";

const features = [
  { icon: Globe, label: "Multiple Choice", description: "Pick the right capital from 4 options" },
  { icon: Keyboard, label: "Free Text", description: "Type the capital from memory" },
  { icon: MapPin, label: "Map Pin", description: "Drop a pin where the capital is" },
  { icon: Flag, label: "Flag Quiz", description: "Identify countries by their flags" },
];

export default function HomePage() {
  const [stats, setStats] = useState<StoredStats | null>(null);

  useEffect(() => {
    setStats(getStats());
  }, []);

  return (
    <div className="flex flex-col items-center gap-8 py-8">
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-bold tracking-tight">
          Capital Quest
        </h1>
        <p className="text-muted-foreground text-lg max-w-md">
          Master every capital in the world. Choose your mode, pick a region, and start learning.
        </p>
      </div>

      <Link href="/play">
        <Button size="lg" className="text-lg px-8 py-6">
          Start Playing
        </Button>
      </Link>

      <div className="grid grid-cols-2 gap-3 w-full max-w-md">
        {features.map((f) => (
          <Card key={f.label} className="border-border/50">
            <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
              <f.icon className="h-6 w-6 text-primary" />
              <span className="font-medium text-sm">{f.label}</span>
              <span className="text-xs text-muted-foreground">{f.description}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      {stats && stats.gamesPlayed > 0 && (
        <Card className="w-full max-w-md">
          <CardContent className="p-4 text-center space-y-1">
            <p className="text-sm text-muted-foreground">Games played</p>
            <p className="text-2xl font-bold">{stats.gamesPlayed}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify in browser**

```bash
npm run dev
```

Home page should show title, description, play button, 4 feature cards, and games played count (if any).

- [ ] **Step 3: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: add home page with feature cards and play button"
```

---

## Task 10: Play Setup Page

**Files:**
- Create: `src/app/play/page.tsx`

- [ ] **Step 1: Build play setup page**

Create `src/app/play/page.tsx`:

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Globe, Keyboard, MapPin, Flag, Shuffle } from "lucide-react";
import { getRegions } from "@/lib/countries";
import { cn } from "@/lib/utils";
import type { GameMode, Region } from "@/lib/types";

const modes: Array<{ value: GameMode; label: string; icon: typeof Globe; description: string }> = [
  { value: "multiple-choice", label: "Multiple Choice", icon: Globe, description: "Pick the right capital" },
  { value: "free-text", label: "Free Text", icon: Keyboard, description: "Type the answer" },
  { value: "map-pin", label: "Map Pin", icon: MapPin, description: "Pin it on the map" },
  { value: "flag-quiz", label: "Flag Quiz", icon: Flag, description: "Name the country" },
  { value: "mixed", label: "Mixed", icon: Shuffle, description: "All modes randomly" },
];

const counts = [10, 20, 50, "all"] as const;

export default function PlaySetupPage() {
  const router = useRouter();
  const [mode, setMode] = useState<GameMode>("multiple-choice");
  const [region, setRegion] = useState<Region | "World">("World");
  const [count, setCount] = useState<number | "all">(10);

  const regions = getRegions();

  function handleStart() {
    const params = new URLSearchParams({
      mode,
      region,
      count: String(count),
    });
    router.push(`/play/game?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-6 max-w-md mx-auto py-4">
      <h1 className="text-2xl font-bold text-center">Game Setup</h1>

      {/* Mode Selection */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Game Mode</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-2">
          {modes.map((m) => (
            <button
              key={m.value}
              onClick={() => setMode(m.value)}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-lg border p-3 text-center transition-colors",
                mode === m.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:border-primary/50"
              )}
            >
              <m.icon className="h-5 w-5" />
              <span className="text-sm font-medium">{m.label}</span>
              <span className="text-xs text-muted-foreground">{m.description}</span>
            </button>
          ))}
        </CardContent>
      </Card>

      {/* Region Selection */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Region</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Badge
            variant={region === "World" ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setRegion("World")}
          >
            World
          </Badge>
          {regions.map((r) => (
            <Badge
              key={r}
              variant={region === r ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setRegion(r)}
            >
              {r}
            </Badge>
          ))}
        </CardContent>
      </Card>

      {/* Question Count */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Questions</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2">
          {counts.map((c) => (
            <Badge
              key={c}
              variant={count === c ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setCount(c)}
            >
              {c === "all" ? "All" : c}
            </Badge>
          ))}
        </CardContent>
      </Card>

      <Button size="lg" className="w-full text-lg" onClick={handleStart}>
        Start Game
      </Button>
    </div>
  );
}
```

- [ ] **Step 2: Verify in browser**

Navigate to /play. Should see mode selection grid, region badges, count badges, and start button. Clicking "Start Game" should navigate to /play/game with URL params.

- [ ] **Step 3: Commit**

```bash
git add src/app/play/page.tsx
git commit -m "feat: add play setup page with mode, region, and count selection"
```

---

## Task 11: Shared Game Components

**Files:**
- Create: `src/components/game/question-header.tsx`, `src/components/game/reveal-button.tsx`, `src/components/game/score-display.tsx`, `src/components/game/progress-bar.tsx`

- [ ] **Step 1: Create question header (country name + flag)**

Create `src/components/game/question-header.tsx`:

```tsx
import type { Country, QuestionMode } from "@/lib/types";

interface QuestionHeaderProps {
  country: Country;
  mode: QuestionMode;
  questionNumber: number;
  totalQuestions: number;
}

export function QuestionHeader({ country, mode, questionNumber, totalQuestions }: QuestionHeaderProps) {
  const showCountryName = mode !== "flag-quiz";
  const showFlag = mode !== "flag-quiz"; // Flag quiz shows flag separately as the main prompt

  return (
    <div className="text-center space-y-2">
      <p className="text-sm text-muted-foreground">
        Question {questionNumber} of {totalQuestions}
      </p>
      {showFlag && (
        <span
          className={`fi fi-${country.code.toLowerCase()} text-5xl rounded shadow-sm`}
          role="img"
          aria-label={`Flag of ${country.name}`}
        />
      )}
      {showCountryName && (
        <h2 className="text-2xl font-bold">{country.name}</h2>
      )}
      {mode === "map-pin" && (
        <p className="text-muted-foreground">Tap where <strong>{country.capital}</strong> is located</p>
      )}
      {(mode === "multiple-choice" || mode === "free-text") && (
        <p className="text-muted-foreground">What is the capital?</p>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Create reveal button**

Create `src/components/game/reveal-button.tsx`:

```tsx
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";

interface RevealButtonProps {
  onReveal: () => void;
  disabled?: boolean;
}

export function RevealButton({ onReveal, disabled }: RevealButtonProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onReveal}
      disabled={disabled}
      className="text-muted-foreground"
    >
      <Eye className="h-4 w-4 mr-1" />
      Reveal Answer (0 pts)
    </Button>
  );
}
```

- [ ] **Step 3: Create score display**

Create `src/components/game/score-display.tsx`:

```tsx
import { cn } from "@/lib/utils";

interface ScoreDisplayProps {
  score: number;
  show: boolean;
  correctAnswer: string;
  wasCorrect: boolean;
  distanceKm?: number;
}

export function ScoreDisplay({ score, show, correctAnswer, wasCorrect, distanceKm }: ScoreDisplayProps) {
  if (!show) return null;

  return (
    <div className={cn(
      "rounded-lg p-4 text-center space-y-1",
      wasCorrect ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
    )}>
      <p className="text-2xl font-bold">+{score} pts</p>
      {!wasCorrect && (
        <p className="text-sm">
          Correct answer: <strong>{correctAnswer}</strong>
        </p>
      )}
      {distanceKm !== undefined && (
        <p className="text-sm">
          {distanceKm === 0 ? "Exact location!" : `${distanceKm} km away`}
        </p>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Create progress bar**

Create `src/components/game/progress-bar.tsx`:

```tsx
import { Progress } from "@/components/ui/progress";

interface GameProgressProps {
  current: number;
  total: number;
  totalScore: number;
}

export function GameProgress({ current, total, totalScore }: GameProgressProps) {
  const percent = (current / total) * 100;

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>{current}/{total}</span>
        <span>{totalScore.toLocaleString()} pts</span>
      </div>
      <Progress value={percent} className="h-2" />
    </div>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add src/components/game/
git commit -m "feat: add shared game UI components (header, reveal, score, progress)"
```

---

## Task 12: Multiple Choice Component

**Files:**
- Create: `src/components/game/multiple-choice.tsx`

- [ ] **Step 1: Build multiple choice component**

Create `src/components/game/multiple-choice.tsx`:

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { scoreMultipleChoice } from "@/lib/scoring";
import { QuestionHeader } from "./question-header";
import { RevealButton } from "./reveal-button";
import { ScoreDisplay } from "./score-display";
import type { Question } from "@/lib/types";

interface MultipleChoiceProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (answer: string | null, score: number) => void;
}

export function MultipleChoice({
  question,
  questionNumber,
  totalQuestions,
  onAnswer,
}: MultipleChoiceProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const answered = score !== null;
  const correctCapital = question.country.capital;

  function handleSelect(capital: string) {
    if (answered) return;
    const pts = scoreMultipleChoice(correctCapital, capital);
    setSelected(capital);
    setScore(pts);
  }

  function handleReveal() {
    setRevealed(true);
    setScore(0);
    setSelected(null);
  }

  function handleNext() {
    onAnswer(revealed ? null : selected, score ?? 0);
  }

  return (
    <div className="flex flex-col gap-4">
      <QuestionHeader
        country={question.country}
        mode="multiple-choice"
        questionNumber={questionNumber}
        totalQuestions={totalQuestions}
      />

      <div className="grid grid-cols-1 gap-2">
        {question.options!.map((option) => {
          const isCorrect = option.capital === correctCapital;
          const isSelected = option.capital === selected;

          return (
            <button
              key={option.code}
              onClick={() => handleSelect(option.capital)}
              disabled={answered}
              className={cn(
                "rounded-lg border p-3 text-left transition-colors text-sm font-medium",
                !answered && "hover:border-primary/50 hover:bg-primary/5",
                answered && isCorrect && "border-green-500 bg-green-50 text-green-800",
                answered && isSelected && !isCorrect && "border-red-500 bg-red-50 text-red-800",
                answered && !isCorrect && !isSelected && "opacity-50"
              )}
            >
              {option.capital}
            </button>
          );
        })}
      </div>

      {!answered && <RevealButton onReveal={handleReveal} />}

      <ScoreDisplay
        score={score ?? 0}
        show={answered}
        correctAnswer={correctCapital}
        wasCorrect={score === 1000}
      />

      {answered && (
        <Button onClick={handleNext} className="w-full">
          Next
        </Button>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify component renders**

This will be verified when the game page is complete. For now, ensure no TypeScript errors:

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add src/components/game/multiple-choice.tsx
git commit -m "feat: add multiple choice game component"
```

---

## Task 13: Free Text Component

**Files:**
- Create: `src/components/game/free-text-input.tsx`

- [ ] **Step 1: Build free text component**

Create `src/components/game/free-text-input.tsx`:

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { scoreFreeText } from "@/lib/scoring";
import { QuestionHeader } from "./question-header";
import { RevealButton } from "./reveal-button";
import { ScoreDisplay } from "./score-display";
import type { Question } from "@/lib/types";

interface FreeTextInputProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (answer: string | null, score: number) => void;
}

export function FreeTextInput({
  question,
  questionNumber,
  totalQuestions,
  onAnswer,
}: FreeTextInputProps) {
  const [input, setInput] = useState("");
  const [score, setScore] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const answered = score !== null;
  const correctCapital = question.country.capital;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (answered || !input.trim()) return;
    const pts = scoreFreeText(correctCapital, input);
    setScore(pts);
  }

  function handleReveal() {
    setRevealed(true);
    setScore(0);
  }

  function handleNext() {
    onAnswer(revealed ? null : input, score ?? 0);
  }

  return (
    <div className="flex flex-col gap-4">
      <QuestionHeader
        country={question.country}
        mode="free-text"
        questionNumber={questionNumber}
        totalQuestions={totalQuestions}
      />

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type the capital..."
          disabled={answered}
          autoFocus
          className="flex-1"
        />
        <Button type="submit" disabled={answered || !input.trim()}>
          Submit
        </Button>
      </form>

      {!answered && <RevealButton onReveal={handleReveal} />}

      <ScoreDisplay
        score={score ?? 0}
        show={answered}
        correctAnswer={correctCapital}
        wasCorrect={score === 1000}
      />

      {answered && (
        <Button onClick={handleNext} className="w-full">
          Next
        </Button>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Type check**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add src/components/game/free-text-input.tsx
git commit -m "feat: add free text input game component with fuzzy matching"
```

---

## Task 14: Map Pin Component

**Files:**
- Create: `src/components/map/game-map.tsx`, `src/components/game/map-pin.tsx`

This is the most complex component. Leaflet must be dynamically imported to avoid SSR errors.

- [ ] **Step 1: Create the Leaflet map wrapper**

Create `src/components/map/game-map.tsx`:

```tsx
"use client";

import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet default marker icon
const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const correctIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  className: "correct-pin-icon",
});

interface GameMapProps {
  onPinDrop: (lat: number, lng: number) => void;
  disabled: boolean;
  userPin?: { lat: number; lng: number } | null;
  correctPin?: { lat: number; lng: number } | null;
}

function ClickHandler({ onPinDrop, disabled }: { onPinDrop: (lat: number, lng: number) => void; disabled: boolean }) {
  useMapEvents({
    click(e) {
      if (!disabled) {
        onPinDrop(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

export function GameMap({ onPinDrop, disabled, userPin, correctPin }: GameMapProps) {
  return (
    <MapContainer
      center={[20, 0]}
      zoom={2}
      className="h-[50vh] w-full rounded-lg border"
      scrollWheelZoom
      zoomControl
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickHandler onPinDrop={onPinDrop} disabled={disabled} />
      {userPin && <Marker position={[userPin.lat, userPin.lng]} icon={defaultIcon} />}
      {correctPin && <Marker position={[correctPin.lat, correctPin.lng]} icon={correctIcon} />}
    </MapContainer>
  );
}
```

- [ ] **Step 2: Create the map pin game component**

Create `src/components/game/map-pin.tsx`:

```tsx
"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { haversineDistance } from "@/lib/distance";
import { scoreMapPin } from "@/lib/scoring";
import { QuestionHeader } from "./question-header";
import { RevealButton } from "./reveal-button";
import { ScoreDisplay } from "./score-display";
import type { Question } from "@/lib/types";

// Dynamic import to prevent SSR for Leaflet
const GameMap = dynamic(
  () => import("@/components/map/game-map").then((mod) => mod.GameMap),
  { ssr: false, loading: () => <div className="h-[50vh] w-full rounded-lg border bg-muted animate-pulse" /> }
);

interface MapPinProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (answer: { lat: number; lng: number } | null, score: number, distanceKm: number) => void;
}

export function MapPin({
  question,
  questionNumber,
  totalQuestions,
  onAnswer,
}: MapPinProps) {
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const answered = score !== null;
  const correctLat = question.country.lat;
  const correctLng = question.country.lng;

  function handlePinDrop(lat: number, lng: number) {
    if (answered) return;
    setPin({ lat, lng });
  }

  function handleConfirm() {
    if (!pin || answered) return;
    const dist = haversineDistance(pin.lat, pin.lng, correctLat, correctLng);
    const pts = scoreMapPin(dist);
    setDistance(dist);
    setScore(pts);
  }

  function handleReveal() {
    setRevealed(true);
    setScore(0);
  }

  function handleNext() {
    onAnswer(
      revealed ? null : pin,
      score ?? 0,
      distance ?? 0
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <QuestionHeader
        country={question.country}
        mode="map-pin"
        questionNumber={questionNumber}
        totalQuestions={totalQuestions}
      />

      <GameMap
        onPinDrop={handlePinDrop}
        disabled={answered}
        userPin={pin}
        correctPin={answered ? { lat: correctLat, lng: correctLng } : null}
      />

      {!answered && pin && (
        <Button onClick={handleConfirm} className="w-full">
          Confirm Pin
        </Button>
      )}

      {!answered && !pin && (
        <p className="text-center text-sm text-muted-foreground">Tap the map to place your pin</p>
      )}

      {!answered && <RevealButton onReveal={handleReveal} />}

      <ScoreDisplay
        score={score ?? 0}
        show={answered}
        correctAnswer={question.country.capital}
        wasCorrect={(score ?? 0) >= 500}
        distanceKm={distance ?? undefined}
      />

      {answered && (
        <Button onClick={handleNext} className="w-full">
          Next
        </Button>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Type check**

```bash
npx tsc --noEmit
```

- [ ] **Step 4: Commit**

```bash
git add src/components/map/ src/components/game/map-pin.tsx
git commit -m "feat: add map pin game component with Leaflet and distance scoring"
```

---

## Task 15: Flag Quiz Component

**Files:**
- Create: `src/components/game/flag-quiz.tsx`

- [ ] **Step 1: Build flag quiz component**

Create `src/components/game/flag-quiz.tsx`:

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { scoreFlagQuiz } from "@/lib/scoring";
import { RevealButton } from "./reveal-button";
import { ScoreDisplay } from "./score-display";
import type { Question } from "@/lib/types";

interface FlagQuizProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (answer: string | null, score: number) => void;
}

export function FlagQuiz({
  question,
  questionNumber,
  totalQuestions,
  onAnswer,
}: FlagQuizProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const answered = score !== null;
  const correctCode = question.country.code;

  function handleSelect(code: string) {
    if (answered) return;
    const pts = scoreFlagQuiz(correctCode, code);
    setSelected(code);
    setScore(pts);
  }

  function handleReveal() {
    setRevealed(true);
    setScore(0);
    setSelected(null);
  }

  function handleNext() {
    onAnswer(revealed ? null : selected, score ?? 0);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="text-center space-y-2">
        <p className="text-sm text-muted-foreground">
          Question {questionNumber} of {totalQuestions}
        </p>
        <span
          className={`fi fi-${question.country.code.toLowerCase()} text-7xl rounded shadow-sm`}
          role="img"
          aria-label="Mystery flag"
        />
        <p className="text-muted-foreground">Which country does this flag belong to?</p>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {question.options!.map((option) => {
          const isCorrect = option.code === correctCode;
          const isSelected = option.code === selected;

          return (
            <button
              key={option.code}
              onClick={() => handleSelect(option.code)}
              disabled={answered}
              className={cn(
                "rounded-lg border p-3 text-left transition-colors text-sm font-medium flex items-center gap-3",
                !answered && "hover:border-primary/50 hover:bg-primary/5",
                answered && isCorrect && "border-green-500 bg-green-50 text-green-800",
                answered && isSelected && !isCorrect && "border-red-500 bg-red-50 text-red-800",
                answered && !isCorrect && !isSelected && "opacity-50"
              )}
            >
              <span className={`fi fi-${option.code.toLowerCase()} text-xl rounded`} />
              {option.name}
            </button>
          );
        })}
      </div>

      {!answered && <RevealButton onReveal={handleReveal} />}

      <ScoreDisplay
        score={score ?? 0}
        show={answered}
        correctAnswer={question.country.name}
        wasCorrect={score === 1000}
      />

      {answered && (
        <Button onClick={handleNext} className="w-full">
          Next
        </Button>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Type check**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add src/components/game/flag-quiz.tsx
git commit -m "feat: add flag quiz game component with SVG flags"
```

---

## Task 16: Game Page (Orchestrator)

**Files:**
- Create: `src/app/play/game/page.tsx`, `src/lib/game-engine.ts`

- [ ] **Step 1: Create game engine hook**

Create `src/lib/game-engine.ts`:

```tsx
"use client";

import { useState, useCallback, useMemo } from "react";
import { generateQuestions } from "./countries";
import { saveGameResults } from "./storage";
import type { GameSettings, Question, Answer, GameResults, GameMode, Region } from "./types";

interface GameState {
  settings: GameSettings;
  questions: Question[];
  answers: Answer[];
  currentIndex: number;
  finished: boolean;
}

export function useGameEngine(settings: GameSettings) {
  const [state, setState] = useState<GameState>(() => ({
    settings,
    questions: generateQuestions(settings),
    answers: [],
    currentIndex: 0,
    finished: false,
  }));

  const currentQuestion = state.questions[state.currentIndex] ?? null;
  const totalScore = state.answers.reduce((sum, a) => sum + a.score, 0);
  const maxScore = state.answers.length * 1000;

  const submitAnswer = useCallback(
    (userAnswer: string | { lat: number; lng: number } | null, score: number, distanceKm?: number) => {
      setState((prev) => {
        const answer: Answer = {
          question: prev.questions[prev.currentIndex],
          userAnswer,
          correct: score >= 500, // 500+ counts as "correct" for tracking
          score,
          distanceKm,
          revealed: userAnswer === null,
        };

        const newAnswers = [...prev.answers, answer];
        const newIndex = prev.currentIndex + 1;
        const finished = newIndex >= prev.questions.length;

        if (finished) {
          const results: GameResults = {
            settings: prev.settings,
            answers: newAnswers,
            totalScore: newAnswers.reduce((s, a) => s + a.score, 0),
            maxScore: newAnswers.length * 1000,
            timestamp: Date.now(),
          };
          saveGameResults(results);
        }

        return {
          ...prev,
          answers: newAnswers,
          currentIndex: newIndex,
          finished,
        };
      });
    },
    []
  );

  return {
    currentQuestion,
    currentIndex: state.currentIndex,
    totalQuestions: state.questions.length,
    totalScore,
    maxScore,
    answers: state.answers,
    finished: state.finished,
    settings: state.settings,
    submitAnswer,
  };
}

export function parseSettingsFromParams(params: URLSearchParams): GameSettings {
  const mode = (params.get("mode") ?? "multiple-choice") as GameMode;
  const region = (params.get("region") ?? "World") as Region | "World";
  const countRaw = params.get("count") ?? "10";
  const count = countRaw === "all" ? "all" as const : parseInt(countRaw, 10);

  return { mode, region, count };
}
```

- [ ] **Step 2: Create game page**

Create `src/app/play/game/page.tsx`:

```tsx
"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import { useGameEngine, parseSettingsFromParams } from "@/lib/game-engine";
import { GameProgress } from "@/components/game/progress-bar";
import { MultipleChoice } from "@/components/game/multiple-choice";
import { FreeTextInput } from "@/components/game/free-text-input";
import { MapPin } from "@/components/game/map-pin";
import { FlagQuiz } from "@/components/game/flag-quiz";
import { Button } from "@/components/ui/button";

function GameContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const settings = parseSettingsFromParams(searchParams);
  const game = useGameEngine(settings);

  if (game.finished) {
    router.push("/results");
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">Loading results...</p>
      </div>
    );
  }

  if (!game.currentQuestion) {
    return (
      <div className="text-center py-20 space-y-4">
        <p>No questions available for this selection.</p>
        <Button onClick={() => router.push("/play")}>Back to Setup</Button>
      </div>
    );
  }

  const question = game.currentQuestion;

  return (
    <div className="max-w-lg mx-auto flex flex-col gap-6 py-4">
      <GameProgress
        current={game.currentIndex}
        total={game.totalQuestions}
        totalScore={game.totalScore}
      />

      {question.mode === "multiple-choice" && (
        <MultipleChoice
          key={game.currentIndex}
          question={question}
          questionNumber={game.currentIndex + 1}
          totalQuestions={game.totalQuestions}
          onAnswer={(answer, score) => game.submitAnswer(answer, score)}
        />
      )}

      {question.mode === "free-text" && (
        <FreeTextInput
          key={game.currentIndex}
          question={question}
          questionNumber={game.currentIndex + 1}
          totalQuestions={game.totalQuestions}
          onAnswer={(answer, score) => game.submitAnswer(answer, score)}
        />
      )}

      {question.mode === "map-pin" && (
        <MapPin
          key={game.currentIndex}
          question={question}
          questionNumber={game.currentIndex + 1}
          totalQuestions={game.totalQuestions}
          onAnswer={(answer, score, distance) => game.submitAnswer(answer, score, distance)}
        />
      )}

      {question.mode === "flag-quiz" && (
        <FlagQuiz
          key={game.currentIndex}
          question={question}
          questionNumber={game.currentIndex + 1}
          totalQuestions={game.totalQuestions}
          onAnswer={(answer, score) => game.submitAnswer(answer, score)}
        />
      )}
    </div>
  );
}

export default function GamePage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center py-20"><p>Loading...</p></div>}>
      <GameContent />
    </Suspense>
  );
}
```

- [ ] **Step 3: Verify full game flow in browser**

```bash
npm run dev
```

Navigate to /play → select mode/region/count → Start Game → play through questions. All 4 modes should work.

- [ ] **Step 4: Commit**

```bash
git add src/lib/game-engine.ts src/app/play/game/page.tsx
git commit -m "feat: add game orchestrator page with all 4 modes"
```

---

## Task 17: Results Page

**Files:**
- Create: `src/app/results/page.tsx`

- [ ] **Step 1: Build results page**

Create `src/app/results/page.tsx`:

```tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { getStats } from "@/lib/storage";
import { getAllCountries } from "@/lib/countries";
import type { GameResults } from "@/lib/types";

export default function ResultsPage() {
  const router = useRouter();
  const [results, setResults] = useState<GameResults | null>(null);

  useEffect(() => {
    const stats = getStats();
    setResults(stats.lastResults);
  }, []);

  if (!results) {
    return (
      <div className="text-center py-20 space-y-4">
        <p>No results to show.</p>
        <Button onClick={() => router.push("/play")}>Play a Game</Button>
      </div>
    );
  }

  const percentage = Math.round((results.totalScore / results.maxScore) * 100);
  const correctCount = results.answers.filter((a) => a.correct).length;
  const missedAnswers = results.answers.filter((a) => !a.correct);

  function handleRetryMissed() {
    const missedCodes = missedAnswers.map((a) => a.question.country.code);
    // Store missed codes and redirect to game with retry mode
    localStorage.setItem("capital-quest-retry", JSON.stringify(missedCodes));
    const params = new URLSearchParams({
      mode: results!.settings.mode,
      region: results!.settings.region,
      count: String(missedCodes.length),
      retry: "true",
    });
    router.push(`/play/game?${params.toString()}`);
  }

  function handlePlayAgain() {
    const params = new URLSearchParams({
      mode: results!.settings.mode,
      region: results!.settings.region,
      count: String(results!.settings.count),
    });
    router.push(`/play/game?${params.toString()}`);
  }

  return (
    <div className="max-w-lg mx-auto flex flex-col gap-6 py-4">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Results</h1>
        <p className="text-5xl font-bold text-primary">{results.totalScore.toLocaleString()}</p>
        <p className="text-muted-foreground">
          out of {results.maxScore.toLocaleString()} ({percentage}%)
        </p>
        <p className="text-sm text-muted-foreground">
          {correctCount} of {results.answers.length} correct
        </p>
      </div>

      {/* Answer Breakdown */}
      <div className="space-y-2">
        <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Breakdown</h2>
        {results.answers.map((answer, i) => (
          <Card key={i} className={cn("border-l-4", answer.correct ? "border-l-green-500" : "border-l-red-500")}>
            <CardContent className="p-3 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className={`fi fi-${answer.question.country.code.toLowerCase()} text-lg rounded`} />
                <div>
                  <p className="text-sm font-medium">{answer.question.country.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {answer.revealed
                      ? "Revealed"
                      : answer.question.mode === "map-pin" && answer.distanceKm !== undefined
                        ? `${answer.distanceKm} km away`
                        : answer.correct
                          ? "Correct"
                          : `Answer: ${answer.question.country.capital}`}
                  </p>
                </div>
              </div>
              <span className={cn(
                "text-sm font-bold",
                answer.score >= 500 ? "text-green-600" : "text-red-500"
              )}>
                +{answer.score}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2">
        {missedAnswers.length > 0 && (
          <Button onClick={handleRetryMissed} variant="default" className="w-full">
            Retry Missed ({missedAnswers.length})
          </Button>
        )}
        <Button onClick={handlePlayAgain} variant="outline" className="w-full">
          Play Again
        </Button>
        <Button onClick={() => router.push("/")} variant="ghost" className="w-full">
          Back to Menu
        </Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Add retry support to game engine**

Update `src/lib/game-engine.ts` — add to `parseSettingsFromParams`:

In the game page (`src/app/play/game/page.tsx`), add retry logic. When `retry=true` is in the URL params, read the retry codes from localStorage and filter questions to only those countries. Update the `GameContent` component:

The retry flow is wired through three changes:

**Change 1: `src/lib/types.ts`** — Add `retryCodes` to `GameSettings`:
```typescript
export interface GameSettings {
  mode: GameMode;
  region: Region | "World";
  count: number | "all";
  retryCodes?: string[]; // Country codes for retry mode
}
```

**Change 2: `src/lib/countries.ts`** — Replace the first 5 lines of `generateQuestions` with retry-aware pool selection:
```typescript
export function generateQuestions(settings: GameSettings): Question[] {
  let pool: Country[];

  if (settings.retryCodes && settings.retryCodes.length > 0) {
    pool = countries.filter((c) => settings.retryCodes!.includes(c.code));
  } else {
    pool = settings.region === "World"
      ? getAllCountries()
      : getCountriesByRegion(settings.region);
  }

  const shuffled = shuffle(pool);
  const selected =
    settings.count === "all" ? shuffled : shuffled.slice(0, settings.count);
  // ... rest of function unchanged (mode assignment + return)
```

**Change 3: `src/lib/game-engine.ts`** — Replace `parseSettingsFromParams` entirely:
```typescript
export function parseSettingsFromParams(params: URLSearchParams): GameSettings {
  const mode = (params.get("mode") ?? "multiple-choice") as GameMode;
  const region = (params.get("region") ?? "World") as Region | "World";
  const countRaw = params.get("count") ?? "10";
  const count = countRaw === "all" ? "all" as const : parseInt(countRaw, 10);
  const isRetry = params.get("retry") === "true";

  let retryCodes: string[] | undefined;
  if (isRetry && typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem("capital-quest-retry");
      retryCodes = raw ? JSON.parse(raw) : undefined;
      localStorage.removeItem("capital-quest-retry");
    } catch {
      // ignore
    }
  }

  return { mode, region, count, retryCodes };
}
```

No changes needed to the game page (`src/app/play/game/page.tsx`) — it already calls `parseSettingsFromParams` which now returns `retryCodes`, and passes settings to `useGameEngine` which calls `generateQuestions`.

- [ ] **Step 3: Verify in browser**

Play a full game, see results page with breakdown, test "Retry Missed" and "Play Again" buttons.

- [ ] **Step 4: Commit**

```bash
git add src/app/results/page.tsx src/lib/game-engine.ts src/lib/countries.ts src/lib/types.ts
git commit -m "feat: add results page with score breakdown and retry missed"
```

---

## Task 18: Stats Page

**Files:**
- Create: `src/app/stats/page.tsx`

- [ ] **Step 1: Build stats page**

Create `src/app/stats/page.tsx`:

```tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getStats, getMostMissed, clearStats } from "@/lib/storage";
import { getAllCountries } from "@/lib/countries";
import type { StoredStats } from "@/lib/types";

export default function StatsPage() {
  const router = useRouter();
  const [stats, setStats] = useState<StoredStats | null>(null);
  const [mostMissed, setMostMissed] = useState<Array<{ code: string; count: number }>>([]);
  const countries = getAllCountries();

  useEffect(() => {
    setStats(getStats());
    setMostMissed(getMostMissed());
  }, []);

  if (!stats || stats.gamesPlayed === 0) {
    return (
      <div className="text-center py-20 space-y-4">
        <h1 className="text-2xl font-bold">No Stats Yet</h1>
        <p className="text-muted-foreground">Play some games to see your statistics!</p>
        <Button onClick={() => router.push("/play")}>Start Playing</Button>
      </div>
    );
  }

  function getCountryName(code: string): string {
    return countries.find((c) => c.code === code)?.name ?? code;
  }

  function getCountryCapital(code: string): string {
    return countries.find((c) => c.code === code)?.capital ?? "Unknown";
  }

  function handleClear() {
    if (window.confirm("Are you sure you want to clear all stats?")) {
      clearStats();
      setStats(getStats());
      setMostMissed([]);
    }
  }

  const bestScoreEntries = Object.entries(stats.bestScores)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10);

  return (
    <div className="max-w-lg mx-auto flex flex-col gap-6 py-4">
      <h1 className="text-2xl font-bold text-center">Your Stats</h1>

      <Card>
        <CardContent className="p-4 text-center">
          <p className="text-4xl font-bold text-primary">{stats.gamesPlayed}</p>
          <p className="text-sm text-muted-foreground">Games Played</p>
        </CardContent>
      </Card>

      {/* Best Scores */}
      {bestScoreEntries.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Best Scores</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {bestScoreEntries.map(([key, score]) => {
              const [mode, region, count] = key.split("|");
              return (
                <div key={key} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {mode} / {region} / {count}
                  </span>
                  <span className="font-medium">{score.toLocaleString()} pts</span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Most Missed Capitals */}
      {mostMissed.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Most Missed Capitals</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {mostMissed.slice(0, 10).map(({ code, count }) => (
              <div key={code} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-2">
                  <span className={`fi fi-${code.toLowerCase()} text-lg rounded`} />
                  <div>
                    <span className="font-medium">{getCountryName(code)}</span>
                    <span className="text-muted-foreground ml-1">— {getCountryCapital(code)}</span>
                  </div>
                </div>
                <span className="text-red-500 font-medium">x{count}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Button variant="ghost" className="text-destructive" onClick={handleClear}>
        Clear All Stats
      </Button>
    </div>
  );
}
```

- [ ] **Step 2: Verify in browser**

Navigate to /stats — should show games played, best scores, and most missed capitals (after playing some games).

- [ ] **Step 3: Commit**

```bash
git add src/app/stats/page.tsx
git commit -m "feat: add stats page with best scores and most missed capitals"
```

---

## Task 19: Integration Testing & Polish

**Files:**
- Modify: various files for bug fixes

- [ ] **Step 1: Run all unit tests**

```bash
npm run test
```

Fix any failures.

- [ ] **Step 2: Full manual test flow**

```bash
npm run dev
```

Test the complete flow:
1. Home page loads with features and play button
2. /play — select each mode, region, count
3. Play through multiple choice, free text, map pin, flag quiz
4. Mixed mode randomizes correctly
5. Reveal button works in all modes (0 points)
6. Results page shows correct breakdown
7. "Retry Missed" replays only wrong answers
8. "Play Again" works with same settings
9. Stats page shows accumulated data
10. Mobile responsive — test at 375px width

- [ ] **Step 3: Run production build**

```bash
npm run build
```

Fix any build errors (common: Leaflet SSR issues, missing "use client" directives).

- [ ] **Step 4: Commit final polish**

```bash
git add -A
git commit -m "chore: integration testing and polish"
```

---

## Task 20: Deploy to Vercel

- [ ] **Step 1: Push to GitHub**

```bash
git remote add origin <github-repo-url>
git push -u origin main
```

- [ ] **Step 2: Connect to Vercel**

Go to vercel.com → Import Git Repository → select the repo → Deploy.

No environment variables needed (no API keys, no database).

- [ ] **Step 3: Verify production deployment**

Open the Vercel URL and run through the full game flow. Check:
- Leaflet map tiles load
- Flag SVGs render
- localStorage persists between sessions
- Mobile layout works

- [ ] **Step 4: Share the URL with Ida**
