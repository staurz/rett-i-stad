"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { scoreFlagQuiz } from "@/lib/scoring";
import { useI18n } from "@/lib/i18n";
import { getLocalizedCountryName } from "@/lib/country-names";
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
  const { t, language } = useI18n();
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
          {t("game.question")} {questionNumber} {t("game.of")} {totalQuestions}
        </p>
        <span
          className={`fi fi-${question.country.code.toLowerCase()} text-7xl rounded shadow-sm`}
          role="img"
          aria-label="Mystery flag"
        />
        <p className="text-muted-foreground">{t("game.whichCountry")}</p>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {question.options!.map((option) => {
          const isCorrect = option.code === correctCode;
          const isSelected = option.code === selected;
          const displayName = getLocalizedCountryName(option, language);

          return (
            <button
              key={option.code}
              onClick={() => handleSelect(option.code)}
              disabled={answered}
              className={cn(
                "rounded-lg border p-3 text-left transition-colors text-sm font-medium flex items-center gap-3 cursor-pointer",
                !answered && "hover:border-primary/50 hover:bg-primary/5",
                answered && isCorrect && "border-green-500 bg-green-50 text-green-800",
                answered && isSelected && !isCorrect && "border-red-500 bg-red-50 text-red-800",
                answered && !isCorrect && !isSelected && "opacity-50"
              )}
            >
              <span className={`fi fi-${option.code.toLowerCase()} text-xl rounded`} />
              {displayName}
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
        localizedAnswer={getLocalizedCountryName(question.country, language)}
      />

      {answered && (
        <Button onClick={handleNext} className="w-full" autoFocus>
          {t("game.next")}
        </Button>
      )}
    </div>
  );
}
