"use client";

import { useState, useCallback } from "react";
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
