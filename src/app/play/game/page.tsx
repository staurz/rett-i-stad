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
import { useI18n } from "@/lib/i18n";

function GameContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { t } = useI18n();
  const settings = parseSettingsFromParams(searchParams);
  const game = useGameEngine(settings);

  if (game.finished) {
    router.push("/results");
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">{t("game.loadingResults")}</p>
      </div>
    );
  }

  if (!game.currentQuestion) {
    return (
      <div className="text-center py-20 space-y-4">
        <p>{t("game.noQuestions")}</p>
        <Button onClick={() => router.push("/play")}>{t("game.backToSetup")}</Button>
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
