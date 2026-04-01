import type { Country, QuestionMode } from "@/lib/types";

interface QuestionHeaderProps {
  country: Country;
  mode: QuestionMode;
  questionNumber: number;
  totalQuestions: number;
}

export function QuestionHeader({ country, mode, questionNumber, totalQuestions }: QuestionHeaderProps) {
  const showCountryName = mode !== "flag-quiz";
  const showFlag = mode !== "flag-quiz"; // Flag quiz shows flag separately as the main prompt

  return (
    <div className="text-center space-y-2">
      <p className="text-sm text-muted-foreground">
        Question {questionNumber} of {totalQuestions}
      </p>
      {showFlag && (
        <span
          className={`fi fi-${country.code.toLowerCase()} text-5xl rounded shadow-sm`}
          role="img"
          aria-label={`Flag of ${country.name}`}
        />
      )}
      {showCountryName && (
        <h2 className="text-2xl font-bold">{country.name}</h2>
      )}
      {mode === "map-pin" && (
        <p className="text-muted-foreground">Tap where <strong>{country.capital}</strong> is located</p>
      )}
      {(mode === "multiple-choice" || mode === "free-text") && (
        <p className="text-muted-foreground">What is the capital?</p>
      )}
    </div>
  );
}
