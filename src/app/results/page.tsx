"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { getStats } from "@/lib/storage";
import { useI18n } from "@/lib/i18n";
import { getLocalizedCountryName, getLocalizedCapitalName } from "@/lib/country-names";
import type { GameResults } from "@/lib/types";

export default function ResultsPage() {
  const router = useRouter();
  const { t, language } = useI18n();
  const [results, setResults] = useState<GameResults | null>(null);

  useEffect(() => {
    const stats = getStats();
    setResults(stats.lastResults);
  }, []);

  if (!results) {
    return (
      <div className="text-center py-20 space-y-4">
        <p>{t("results.noResults")}</p>
        <Button onClick={() => router.push("/play")}>{t("results.playGame")}</Button>
      </div>
    );
  }

  const percentage = Math.round((results.totalScore / results.maxScore) * 100);
  const correctCount = results.answers.filter((a) => a.correct).length;
  const missedAnswers = results.answers.filter((a) => !a.correct);

  function handleRetryMissed() {
    const missedCodes = missedAnswers.map((a) => a.question.country.code);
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
        <h1 className="text-3xl font-bold">{t("results.title")}</h1>
        <p className="text-5xl font-bold text-primary">{results.totalScore.toLocaleString()}</p>
        <p className="text-muted-foreground">
          {t("results.outOf")} {results.maxScore.toLocaleString()} ({percentage}%)
        </p>
        <p className="text-sm text-muted-foreground">
          {correctCount} {t("results.outOf")} {results.answers.length} {t("results.correct")}
        </p>
      </div>

      {/* Answer Breakdown */}
      <div className="space-y-2">
        <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">{t("results.breakdown")}</h2>
        {results.answers.map((answer, i) => {
          const localizedCountry = getLocalizedCountryName(answer.question.country, language);
          const localizedCapital = getLocalizedCapitalName(answer.question.country, language);
          return (
            <Card key={i} className={cn("border-l-4", answer.correct ? "border-l-green-500" : "border-l-red-500")}>
              <CardContent className="p-3 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className={`fi fi-${answer.question.country.code.toLowerCase()} text-lg rounded`} />
                  <div>
                    <p className="text-sm font-medium">{localizedCountry}</p>
                    <p className="text-xs text-muted-foreground">
                      {answer.revealed
                        ? t("results.revealed")
                        : answer.question.mode === "map-pin" && answer.distanceKm !== undefined
                          ? `${answer.distanceKm} ${t("game.kmAway")}`
                          : answer.correct
                            ? t("results.correctLabel")
                            : `${t("results.answer")}: ${localizedCapital}`}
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
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2">
        {missedAnswers.length > 0 && (
          <Button onClick={handleRetryMissed} variant="default" className="w-full">
            {t("results.retryMissed")} ({missedAnswers.length})
          </Button>
        )}
        <Button onClick={handlePlayAgain} variant="outline" className="w-full">
          {t("results.playAgain")}
        </Button>
        <Button onClick={() => router.push("/")} variant="ghost" className="w-full">
          {t("results.backToMenu")}
        </Button>
      </div>
    </div>
  );
}
