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
