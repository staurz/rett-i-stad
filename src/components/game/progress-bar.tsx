"use client";

import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/lib/i18n";

interface GameProgressProps {
  current: number;
  total: number;
  totalScore: number;
}

export function GameProgress({ current, total, totalScore }: GameProgressProps) {
  const { t } = useI18n();
  const percent = (current / total) * 100;

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>{current}/{total}</span>
        <span>{totalScore.toLocaleString()} {t("game.pts")}</span>
      </div>
      <Progress value={percent} className="h-2" />
    </div>
  );
}
