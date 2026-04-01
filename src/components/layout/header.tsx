"use client";

import Link from "next/link";
import { Compass } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";
import { useEffect, useState } from "react";
import { getStats } from "@/lib/storage";

export function Header() {
  const pathname = usePathname();
  const { language, setLanguage, t } = useI18n();
  const [totalScore, setTotalScore] = useState(0);

  useEffect(() => {
    const stats = getStats();
    if (stats.lastResults) {
      const allScores = Object.values(stats.bestScores);
      const sum = allScores.reduce((a, b) => a + b, 0);
      setTotalScore(sum);
    }
  }, []);

  const navItems = [
    { href: "/", label: t("nav.home") },
    { href: "/play", label: t("nav.play") },
    { href: "/stats", label: t("nav.stats") },
  ];

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-outline-variant/15">
      <div className="max-w-5xl mx-auto flex h-16 items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <Compass className="h-6 w-6 text-primary group-hover:rotate-45 transition-transform duration-300" />
          <span className="text-xl font-extrabold text-primary font-[family-name:var(--font-headline)] tracking-tight">
            Rett i stad
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <nav className="flex gap-0.5 mr-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-3 py-1.5 text-sm rounded-full transition-all font-medium",
                  pathname === item.href
                    ? "bg-primary text-primary-foreground"
                    : "text-on-surface-variant hover:text-primary hover:bg-surface-container-high"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          {totalScore > 0 && (
            <div className="bg-surface-container-high px-3.5 py-1.5 rounded-full flex items-center gap-1.5 mr-2">
              <span className="text-sm">&#9733;</span>
              <span className="font-[family-name:var(--font-headline)] font-bold text-sm text-primary tracking-tight">
                {totalScore.toLocaleString()} {t("game.pts")}
              </span>
            </div>
          )}
          <button
            onClick={() => setLanguage(language === "en" ? "no" : "en")}
            className="px-2.5 py-1.5 text-xs font-bold rounded-full border border-outline-variant/30 hover:bg-surface-container-high transition-colors cursor-pointer text-on-surface-variant"
          >
            {language === "en" ? "NO" : "EN"}
          </button>
        </div>
      </div>
    </header>
  );
}
