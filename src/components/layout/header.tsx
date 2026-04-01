"use client";

import Link from "next/link";
import { Globe } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

export function Header() {
  const pathname = usePathname();
  const { language, setLanguage, t } = useI18n();

  const navItems = [
    { href: "/", label: t("nav.home") },
    { href: "/play", label: t("nav.play") },
    { href: "/stats", label: t("nav.stats") },
  ];

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <Globe className="h-5 w-5 text-primary" />
          <span>Capital Quest</span>
        </Link>
        <div className="flex items-center">
          <nav className="flex gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-3 py-2 text-sm rounded-md transition-colors",
                  pathname === item.href
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <button
            onClick={() => setLanguage(language === "en" ? "no" : "en")}
            className="ml-2 px-2 py-1 text-xs font-medium rounded border border-border hover:bg-accent transition-colors cursor-pointer"
          >
            {language === "en" ? "NO" : "EN"}
          </button>
        </div>
      </div>
    </header>
  );
}
