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
  retryCodes?: string[];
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
