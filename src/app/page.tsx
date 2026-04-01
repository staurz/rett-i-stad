"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Globe, Keyboard, MapPin, Flag, ArrowRight, Flame, Trophy, MapPinned } from "lucide-react";
import { useEffect, useState } from "react";
import { getStats } from "@/lib/storage";
import { useI18n } from "@/lib/i18n";
import type { StoredStats } from "@/lib/types";

const regionCards = [
  { region: "Europe", emoji: "🏰", colorFrom: "from-emerald-500", colorTo: "to-teal-600", descKey: "home.region.europe.desc", count: 44 },
  { region: "Asia", emoji: "🏯", colorFrom: "from-amber-500", colorTo: "to-orange-600", descKey: "home.region.asia.desc", count: 48 },
  { region: "Africa", emoji: "🌍", colorFrom: "from-rose-500", colorTo: "to-pink-600", descKey: "home.region.africa.desc", count: 54 },
  { region: "North America", emoji: "🗽", colorFrom: "from-blue-500", colorTo: "to-indigo-600", descKey: "home.region.americas.desc", count: 23 },
  { region: "Oceania", emoji: "🏝️", colorFrom: "from-cyan-500", colorTo: "to-sky-600", descKey: "home.region.oceania.desc", count: 14 },
  { region: "World", emoji: "🌎", colorFrom: "from-primary", colorTo: "to-primary-dim", descKey: "home.region.world.desc", count: 195, featured: true },
];

const regionKeyMap: Record<string, string> = {
  "World": "region.world",
  "Africa": "region.africa",
  "Asia": "region.asia",
  "Europe": "region.europe",
  "North America": "region.northAmerica",
  "South America": "region.southAmerica",
  "Oceania": "region.oceania",
};

export default function HomePage() {
  const { t } = useI18n();
  const router = useRouter();
  const [stats, setStats] = useState<StoredStats | null>(null);

  useEffect(() => {
    setStats(getStats());
  }, []);

  const totalScore = stats
    ? Object.values(stats.bestScores).reduce((a, b) => a + b, 0)
    : 0;

  function handleQuickPlay(region: string, count: number) {
    const params = new URLSearchParams({
      mode: "mixed",
      region,
      count: String(count),
    });
    router.push(`/play/game?${params.toString()}`);
  }

  return (
    <div className="max-w-5xl mx-auto px-6 pt-8 pb-16">
      {/* Hero Section */}
      <section className="relative mb-16 animate-fade-up">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div className="z-10">
            <span className="text-on-surface-variant font-[family-name:var(--font-body)] font-semibold tracking-[0.2em] text-xs uppercase mb-4 block">
              {t("home.subtitle")}
            </span>
            <h2 className="font-[family-name:var(--font-headline)] text-5xl md:text-7xl font-extrabold text-foreground leading-[1.05] mb-6 whitespace-pre-line">
              {t("home.heroTitle")}
            </h2>
            <p className="text-on-surface-variant text-lg max-w-md mb-10 leading-relaxed">
              {t("home.heroDescription")}
            </p>
            <Link href="/play">
              <button className="group relative flex items-center justify-center gap-3 bg-gradient-to-br from-primary to-primary-dim text-primary-foreground px-10 py-5 rounded-full font-[family-name:var(--font-headline)] font-bold text-xl transition-all active:scale-95 shadow-lg hover:shadow-xl cursor-pointer">
                {t("home.goExplore")}
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
          </div>

          {/* Decorative globe / flag collage */}
          <div className="relative flex justify-center items-center">
            <div className="relative w-full aspect-square max-w-sm">
              {/* Background shape */}
              <div className="absolute inset-0 bg-primary-container/25 rounded-[3rem] rotate-3" />

              {/* Main globe area with flags */}
              <div className="absolute inset-4 bg-surface-container rounded-[2.5rem] shadow-xl flex items-center justify-center overflow-hidden">
                <div className="grid grid-cols-5 gap-2 p-6 opacity-90">
                  {["no","se","dk","fi","de","fr","es","it","gb","pt","jp","kr","cn","in","br","us","au","za","eg","mx","ar","cl","th","ng","ke"].map((code) => (
                    <span key={code} className={`fi fi-${code} text-3xl rounded shadow-sm`} />
                  ))}
                </div>
              </div>

              {/* Floating stat pill */}
              <div className="absolute -bottom-2 -left-2 bg-white/90 backdrop-blur-xl p-3 px-5 rounded-2xl shadow-xl border border-outline-variant/15 flex items-center gap-3 animate-fade-in" style={{ animationDelay: "0.4s" }}>
                <Compass className="h-5 w-5 text-tertiary" />
                <div>
                  <span className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider block">{t("home.gamesPlayed")}</span>
                  <span className="font-[family-name:var(--font-headline)] font-extrabold text-lg text-foreground">{stats?.gamesPlayed ?? 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      {stats && stats.gamesPlayed > 0 && (
        <section className="mb-16 animate-fade-up" style={{ animationDelay: "0.15s" }}>
          <div className="bg-surface-container rounded-[2rem] p-8 md:p-10 flex flex-col md:flex-row gap-8 items-center justify-around shadow-sm border border-outline-variant/10">
            <StatItem
              icon={<Flame className="h-5 w-5 text-tertiary" />}
              label={t("home.gamesPlayed")}
              value={String(stats.gamesPlayed)}
            />
            <div className="hidden md:block w-px h-14 bg-outline-variant/25" />
            <StatItem
              icon={<Trophy className="h-5 w-5 text-secondary" />}
              label={t("home.totalScore")}
              value={totalScore.toLocaleString()}
            />
            <div className="hidden md:block w-px h-14 bg-outline-variant/25" />
            <StatItem
              icon={<MapPinned className="h-5 w-5 text-primary" />}
              label={t("stats.mostMissed")}
              value={String(Object.keys(stats.missedCapitals).length)}
            />
          </div>
        </section>
      )}

      {/* Quick Play Region Cards */}
      <section className="animate-fade-up" style={{ animationDelay: "0.3s" }}>
        <div className="flex justify-between items-end mb-8">
          <div>
            <h3 className="font-[family-name:var(--font-headline)] text-3xl font-extrabold text-foreground mb-2">
              {t("home.quickPlay")}
            </h3>
            <p className="text-on-surface-variant">{t("home.quickPlayDesc")}</p>
          </div>
          <Link href="/play" className="text-primary font-[family-name:var(--font-body)] font-bold flex items-center gap-1 hover:underline text-sm">
            {t("home.viewAll")}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {regionCards.map((card, i) => (
            <div
              key={card.region}
              className="group relative bg-white rounded-3xl overflow-hidden hover:shadow-xl transition-all duration-300 border border-outline-variant/10 cursor-pointer"
              onClick={() => handleQuickPlay(card.region, Math.min(card.count, 10))}
            >
              {/* Gradient header */}
              <div className={`h-32 bg-gradient-to-br ${card.colorFrom} ${card.colorTo} flex items-center justify-center relative overflow-hidden`}>
                <span className="text-6xl opacity-80 group-hover:scale-110 transition-transform duration-500">
                  {card.emoji}
                </span>
                {card.featured && (
                  <div className="absolute top-3 right-3 bg-white/25 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-bold">
                    {t("home.allCapitals").toUpperCase()}
                  </div>
                )}
              </div>

              <div className="p-5">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-[family-name:var(--font-headline)] font-bold text-lg text-foreground">
                      {t(regionKeyMap[card.region] ?? card.region)}
                    </h4>
                    <p className="text-on-surface-variant text-sm">{t(card.descKey)}</p>
                  </div>
                  <div className="bg-surface-container-high px-2.5 py-1 rounded-lg shrink-0">
                    <span className="text-xs font-bold text-primary">{card.count} {t("home.rounds")}</span>
                  </div>
                </div>
                <button className="w-full bg-secondary-container text-on-secondary-container py-3 rounded-xl font-[family-name:var(--font-body)] font-bold hover:bg-secondary hover:text-secondary-foreground transition-colors cursor-pointer">
                  {t("home.startChallenge")}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Game Mode Features */}
      <section className="mt-16 animate-fade-up" style={{ animationDelay: "0.45s" }}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Globe, label: t("feature.multipleChoice"), desc: t("feature.multipleChoice.desc") },
            { icon: Keyboard, label: t("feature.freeText"), desc: t("feature.freeText.desc") },
            { icon: MapPin, label: t("feature.mapPin"), desc: t("feature.mapPin.desc") },
            { icon: Flag, label: t("feature.flagQuiz"), desc: t("feature.flagQuiz.desc") },
          ].map((f) => (
            <div key={f.label} className="bg-white/70 backdrop-blur-sm rounded-2xl border border-outline-variant/10 p-5 text-center hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center mx-auto mb-3">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <span className="font-[family-name:var(--font-headline)] font-bold text-sm text-foreground block mb-1">{f.label}</span>
              <span className="text-xs text-on-surface-variant leading-relaxed">{f.desc}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function StatItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex flex-col items-center md:items-start text-center md:text-left">
      <div className="flex items-center gap-2 mb-1.5">
        {icon}
        <span className="text-on-surface-variant font-[family-name:var(--font-body)] text-sm font-semibold">{label}</span>
      </div>
      <span className="font-[family-name:var(--font-headline)] text-4xl font-extrabold text-foreground">{value}</span>
    </div>
  );
}

function Compass({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" fill="currentColor" />
    </svg>
  );
}
