"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Globe, Keyboard, MapPin, Flag, Shuffle } from "lucide-react";
import { getRegions } from "@/lib/countries";
import { cn } from "@/lib/utils";
import type { GameMode, Region } from "@/lib/types";

const modes: Array<{ value: GameMode; label: string; icon: typeof Globe; description: string }> = [
  { value: "multiple-choice", label: "Multiple Choice", icon: Globe, description: "Pick the right capital" },
  { value: "free-text", label: "Free Text", icon: Keyboard, description: "Type the answer" },
  { value: "map-pin", label: "Map Pin", icon: MapPin, description: "Pin it on the map" },
  { value: "flag-quiz", label: "Flag Quiz", icon: Flag, description: "Name the country" },
  { value: "mixed", label: "Mixed", icon: Shuffle, description: "All modes randomly" },
];

const counts = [10, 20, 50, "all"] as const;

export default function PlaySetupPage() {
  const router = useRouter();
  const [mode, setMode] = useState<GameMode>("multiple-choice");
  const [region, setRegion] = useState<Region | "World">("World");
  const [count, setCount] = useState<number | "all">(10);

  const regions = getRegions();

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
      <h1 className="text-2xl font-bold text-center">Game Setup</h1>

      {/* Mode Selection */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Game Mode</CardTitle>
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
          <CardTitle className="text-base">Region</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Badge
            variant={region === "World" ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setRegion("World")}
          >
            World
          </Badge>
          {regions.map((r) => (
            <Badge
              key={r}
              variant={region === r ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setRegion(r)}
            >
              {r}
            </Badge>
          ))}
        </CardContent>
      </Card>

      {/* Question Count */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Questions</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2">
          {counts.map((c) => (
            <Badge
              key={c}
              variant={count === c ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setCount(c)}
            >
              {c === "all" ? "All" : c}
            </Badge>
          ))}
        </CardContent>
      </Card>

      <Button size="lg" className="w-full text-lg" onClick={handleStart}>
        Start Game
      </Button>
    </div>
  );
}
