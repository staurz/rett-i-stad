"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { scoreMultipleChoice } from "@/lib/scoring";
import { useI18n } from "@/lib/i18n";
import { getLocalizedCapitalName } from "@/lib/country-names";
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
  const { t, language } = useI18n();
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const answered = score !== null;
  const correctCapital = question.country.capital; // always English for scoring

  function handleSelect(capital: string) {
    if (answered) return;
    // capital here is always the English capital (option.capital), so scoring stays pure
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
          const displayCapital = getLocalizedCapitalName(option, language);

          return (
            <button
              key={option.code}
              onClick={() => handleSelect(option.capital)}
              disabled={answered}
              className={cn(
                "rounded-lg border p-3 text-left transition-colors text-sm font-medium cursor-pointer",
                !answered && "hover:border-primary/50 hover:bg-primary/5",
                answered && isCorrect && "border-green-500 bg-green-50 text-green-800",
                answered && isSelected && !isCorrect && "border-red-500 bg-red-50 text-red-800",
                answered && !isCorrect && !isSelected && "opacity-50"
              )}
            >
              {displayCapital}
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
        localizedAnswer={getLocalizedCapitalName(question.country, language)}
      />

      {answered && (
        <Button onClick={handleNext} className="w-full" autoFocus>
          {t("game.next")}
        </Button>
      )}
    </div>
  );
}
