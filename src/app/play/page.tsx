"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Globe, Keyboard, MapPin, Flag, Shuffle } from "lucide-react";
import { getRegions } from "@/lib/countries";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";
import type { GameMode, Region } from "@/lib/types";

const regionKeyMap: Record<string, string> = {
  "World": "region.world",
  "Africa": "region.africa",
  "Asia": "region.asia",
  "Europe": "region.europe",
  "North America": "region.northAmerica",
  "South America": "region.southAmerica",
  "Oceania": "region.oceania",
};

const counts = [10, 20, 50, "all"] as const;

export default function PlaySetupPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [mode, setMode] = useState<GameMode>("multiple-choice");
  const [region, setRegion] = useState<Region | "World">("World");
  const [count, setCount] = useState<number | "all">(10);

  const regions = getRegions();

  const modes: Array<{ value: GameMode; label: string; icon: typeof Globe; description: string }> = [
    { value: "multiple-choice", label: t("mode.multipleChoice"), icon: Globe, description: t("mode.multipleChoice.desc") },
    { value: "free-text", label: t("mode.freeText"), icon: Keyboard, description: t("mode.freeText.desc") },
    { value: "map-pin", label: t("mode.mapPin"), icon: MapPin, description: t("mode.mapPin.desc") },
    { value: "flag-quiz", label: t("mode.flagQuiz"), icon: Flag, description: t("mode.flagQuiz.desc") },
    { value: "mixed", label: t("mode.mixed"), icon: Shuffle, description: t("mode.mixed.desc") },
  ];

  function handleStart() {
    const params = new URLSearchParams({
      mode,
      region,
      count: String(count),
    });
    router.push(`/play/game?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-6 max-w-md mx-auto py-4">
      <h1 className="text-2xl font-bold text-center">{t("setup.title")}</h1>

      {/* Mode Selection */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t("setup.gameMode")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-2">
          {modes.map((m) => (
            <button
              key={m.value}
              onClick={() => setMode(m.value)}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-lg border p-3 text-center transition-colors cursor-pointer",
                mode === m.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:border-primary/50"
              )}
            >
              <m.icon className="h-5 w-5" />
              <span className="text-sm font-medium">{m.label}</span>
              <span className="text-xs text-muted-foreground">{m.description}</span>
            </button>
          ))}
        </CardContent>
      </Card>

      {/* Region Selection */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t("setup.region")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Badge
            variant={region === "World" ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setRegion("World")}
          >
            {t("region.world")}
          </Badge>
          {regions.map((r) => (
            <Badge
              key={r}
              variant={region === r ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setRegion(r)}
            >
              {t(regionKeyMap[r] ?? r)}
            </Badge>
          ))}
        </CardContent>
      </Card>

      {/* Question Count */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t("setup.questions")}</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2">
          {counts.map((c) => (
            <Badge
              key={c}
              variant={count === c ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setCount(c)}
            >
              {c === "all" ? t("setup.all") : c}
            </Badge>
          ))}
        </CardContent>
      </Card>

      <Button size="lg" className="w-full text-lg" onClick={handleStart}>
        {t("setup.startGame")}
      </Button>
    </div>
  );
}
