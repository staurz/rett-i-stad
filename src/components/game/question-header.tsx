"use client";

import { useI18n } from "@/lib/i18n";
import { getLocalizedCountryName, getLocalizedCapitalName } from "@/lib/country-names";
import type { Country, QuestionMode } from "@/lib/types";

interface QuestionHeaderProps {
  country: Country;
  mode: QuestionMode;
  questionNumber: number;
  totalQuestions: number;
}

export function QuestionHeader({ country, mode, questionNumber, totalQuestions }: QuestionHeaderProps) {
  const { t, language } = useI18n();
  const localizedName = getLocalizedCountryName(country, language);
  const localizedCapital = getLocalizedCapitalName(country, language);
  const showCountryName = mode !== "flag-quiz";
  const showFlag = mode !== "flag-quiz"; // Flag quiz shows flag separately as the main prompt

  return (
    <div className="text-center space-y-2">
      <p className="text-sm text-muted-foreground">
        {t("game.question")} {questionNumber} {t("game.of")} {totalQuestions}
      </p>
      {showFlag && (
        <span
          className={`fi fi-${country.code.toLowerCase()} text-5xl rounded shadow-sm`}
          role="img"
          aria-label={`Flag of ${country.name}`}
        />
      )}
      {showCountryName && (
        <h2 className="text-2xl font-bold">{localizedName}</h2>
      )}
      {mode === "map-pin" && (
        <p className="text-muted-foreground">{t("game.tapWhere")} <strong>{localizedCapital}</strong> {t("game.isLocated")}</p>
      )}
      {(mode === "multiple-choice" || mode === "free-text") && (
        <p className="text-muted-foreground">{t("game.whatIsCapital")}</p>
      )}
    </div>
  );
}
