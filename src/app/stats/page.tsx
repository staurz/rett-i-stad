"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getStats, getMostMissed, clearStats } from "@/lib/storage";
import { getAllCountries } from "@/lib/countries";
import { useI18n } from "@/lib/i18n";
import { getLocalizedCountryName, getLocalizedCapitalName } from "@/lib/country-names";
import type { StoredStats } from "@/lib/types";

export default function StatsPage() {
  const router = useRouter();
  const { t, language } = useI18n();
  const [stats, setStats] = useState<StoredStats | null>(null);
  const [mostMissed, setMostMissed] = useState<Array<{ code: string; count: number }>>([]);
  const countries = getAllCountries();

  useEffect(() => {
    setStats(getStats());
    setMostMissed(getMostMissed());
  }, []);

  if (!stats || stats.gamesPlayed === 0) {
    return (
      <div className="text-center py-20 space-y-4">
        <h1 className="text-2xl font-bold">{t("stats.noStats")}</h1>
        <p className="text-muted-foreground">{t("stats.noStatsDesc")}</p>
        <Button onClick={() => router.push("/play")}>{t("stats.startPlaying")}</Button>
      </div>
    );
  }

  function getCountry(code: string) {
    return countries.find((c) => c.code === code) ?? null;
  }

  function handleClear() {
    if (window.confirm(t("stats.clearConfirm"))) {
      clearStats();
      setStats(getStats());
      setMostMissed([]);
    }
  }

  const bestScoreEntries = Object.entries(stats.bestScores)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10);

  return (
    <div className="max-w-lg mx-auto flex flex-col gap-6 py-4">
      <h1 className="text-2xl font-bold text-center">{t("stats.title")}</h1>

      <Card>
        <CardContent className="p-4 text-center">
          <p className="text-4xl font-bold text-primary">{stats.gamesPlayed}</p>
          <p className="text-sm text-muted-foreground">{t("stats.gamesPlayed")}</p>
        </CardContent>
      </Card>

      {/* Best Scores */}
      {bestScoreEntries.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t("stats.bestScores")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {bestScoreEntries.map(([key, score]) => {
              const [mode, region, count] = key.split("|");
              return (
                <div key={key} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {mode} / {region} / {count}
                  </span>
                  <span className="font-medium">{score.toLocaleString()} {t("game.pts")}</span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Most Missed Capitals */}
      {mostMissed.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t("stats.mostMissed")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {mostMissed.slice(0, 10).map(({ code, count }) => {
              const country = getCountry(code);
              const displayName = country ? getLocalizedCountryName(country, language) : code;
              const displayCapital = country ? getLocalizedCapitalName(country, language) : "Unknown";
              return (
                <div key={code} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <span className={`fi fi-${code.toLowerCase()} text-lg rounded`} />
                    <div>
                      <span className="font-medium">{displayName}</span>
                      <span className="text-muted-foreground ml-1">— {displayCapital}</span>
                    </div>
                  </div>
                  <span className="text-red-500 font-medium">x{count}</span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <Button variant="ghost" className="text-destructive" onClick={handleClear}>
        {t("stats.clearAll")}
      </Button>
    </div>
  );
}
