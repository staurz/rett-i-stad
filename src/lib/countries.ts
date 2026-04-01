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
