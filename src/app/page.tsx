"use client";

import Link from "next/link";
import { Globe, Keyboard, MapPin, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { getStats } from "@/lib/storage";
import { useI18n } from "@/lib/i18n";
import type { StoredStats } from "@/lib/types";

export default function HomePage() {
  const { t } = useI18n();
  const [stats, setStats] = useState<StoredStats | null>(null);

  useEffect(() => {
    setStats(getStats());
  }, []);

  const features = [
    { icon: Globe, label: t("feature.multipleChoice"), description: t("feature.multipleChoice.desc") },
    { icon: Keyboard, label: t("feature.freeText"), description: t("feature.freeText.desc") },
    { icon: MapPin, label: t("feature.mapPin"), description: t("feature.mapPin.desc") },
    { icon: Flag, label: t("feature.flagQuiz"), description: t("feature.flagQuiz.desc") },
  ];

  return (
    <div className="flex flex-col items-center gap-8 py-8">
      <div className="text-center space-y-3">
        <h1 className="text-4xl font-bold tracking-tight">
          {t("app.title")}
        </h1>
        <p className="text-muted-foreground text-lg max-w-md">
          {t("app.description")}
        </p>
      </div>

      <Link href="/play">
        <Button size="lg" className="text-lg px-8 py-6">
          {t("home.startPlaying")}
        </Button>
      </Link>

      <div className="grid grid-cols-2 gap-3 w-full max-w-md">
        {features.map((f) => (
          <Card key={f.label} className="border-border/50">
            <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
              <f.icon className="h-6 w-6 text-primary" />
              <span className="font-medium text-sm">{f.label}</span>
              <span className="text-xs text-muted-foreground">{f.description}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      {stats && stats.gamesPlayed > 0 && (
        <Card className="w-full max-w-md">
          <CardContent className="p-4 text-center space-y-1">
            <p className="text-sm text-muted-foreground">{t("home.gamesPlayed")}</p>
            <p className="text-2xl font-bold">{stats.gamesPlayed}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
