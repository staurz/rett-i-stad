"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { haversineDistance } from "@/lib/distance";
import { scoreMapPin } from "@/lib/scoring";
import { useI18n } from "@/lib/i18n";
import { getLocalizedCapitalName } from "@/lib/country-names";
import { QuestionHeader } from "./question-header";
import { RevealButton } from "./reveal-button";
import { ScoreDisplay } from "./score-display";
import type { Question } from "@/lib/types";

// Dynamic import to prevent SSR for Leaflet
const GameMap = dynamic(
  () => import("@/components/map/game-map").then((mod) => mod.GameMap),
  { ssr: false, loading: () => <div className="h-[50vh] w-full rounded-lg border bg-muted animate-pulse" /> }
);

interface MapPinProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (answer: { lat: number; lng: number } | null, score: number, distanceKm: number) => void;
}

export function MapPin({
  question,
  questionNumber,
  totalQuestions,
  onAnswer,
}: MapPinProps) {
  const { t, language } = useI18n();
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const answered = score !== null;
  const correctLat = question.country.lat;
  const correctLng = question.country.lng;

  function handlePinDrop(lat: number, lng: number) {
    if (answered) return;
    setPin({ lat, lng });
  }

  function handleConfirm() {
    if (!pin || answered) return;
    const dist = haversineDistance(pin.lat, pin.lng, correctLat, correctLng);
    const pts = scoreMapPin(dist);
    setDistance(dist);
    setScore(pts);
  }

  function handleReveal() {
    setRevealed(true);
    setScore(0);
  }

  function handleNext() {
    onAnswer(
      revealed ? null : pin,
      score ?? 0,
      distance ?? 0
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <QuestionHeader
        country={question.country}
        mode="map-pin"
        questionNumber={questionNumber}
        totalQuestions={totalQuestions}
      />

      <GameMap
        onPinDrop={handlePinDrop}
        disabled={answered}
        userPin={pin}
        correctPin={answered ? { lat: correctLat, lng: correctLng } : null}
      />

      {!answered && pin && (
        <Button onClick={handleConfirm} className="w-full">
          {t("game.confirmPin")}
        </Button>
      )}

      {!answered && !pin && (
        <p className="text-center text-sm text-muted-foreground">{t("game.tapMap")}</p>
      )}

      {!answered && <RevealButton onReveal={handleReveal} />}

      <ScoreDisplay
        score={score ?? 0}
        show={answered}
        correctAnswer={question.country.capital}
        wasCorrect={(score ?? 0) >= 500}
        distanceKm={distance ?? undefined}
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
