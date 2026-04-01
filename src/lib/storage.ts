import type { GameResults, StoredStats } from "./types";

const STORAGE_KEY = "capital-quest-stats";


function defaultStats(): StoredStats {
  return {
    bestScores: {},
    missedCapitals: {},
    gamesPlayed: 0,
    lastResults: null,
  };
}

export function getStats(): StoredStats {
  if (typeof window === "undefined") return defaultStats();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : defaultStats();
  } catch {
    return defaultStats();
  }
}

function saveStats(stats: StoredStats): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
}

export function saveGameResults(results: GameResults): void {
  const stats = getStats();

  stats.gamesPlayed += 1;
  stats.lastResults = results;

  // Update best score — key uses pipe separator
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
  saveStats(defaultStats());
}
