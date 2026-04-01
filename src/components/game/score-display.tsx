"use client";

import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

interface ScoreDisplayProps {
  score: number;
  show: boolean;
  /** The canonical (English) correct answer for display fallback */
  correctAnswer: string;
  wasCorrect: boolean;
  distanceKm?: number;
  /** When provided, overrides correctAnswer in the display with a localized version */
  localizedAnswer?: string;
}

export function ScoreDisplay({ score, show, correctAnswer, wasCorrect, distanceKm, localizedAnswer }: ScoreDisplayProps) {
  const { t } = useI18n();

  if (!show) return null;

  const displayAnswer = localizedAnswer ?? correctAnswer;

  return (
    <div className={cn(
      "rounded-lg p-4 text-center space-y-1",
      wasCorrect ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
    )}>
      <p className="text-2xl font-bold">+{score} {t("game.pts")}</p>
      {!wasCorrect && (
        <p className="text-sm">
          {t("game.correctAnswer")}: <strong>{displayAnswer}</strong>
        </p>
      )}
      {distanceKm !== undefined && (
        <p className="text-sm">
          {distanceKm === 0 ? t("game.exactLocation") : `${distanceKm} ${t("game.kmAway")}`}
        </p>
      )}
    </div>
  );
}
