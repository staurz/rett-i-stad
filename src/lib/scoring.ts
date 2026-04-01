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
