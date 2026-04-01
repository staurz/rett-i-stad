"use client";

import { useI18n } from "@/lib/i18n";
import { Heart } from "lucide-react";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="py-6 text-center text-sm text-on-surface-variant/60 flex items-center justify-center gap-1.5">
      {t("app.madeFor")} <Heart className="h-3.5 w-3.5 fill-primary/40 text-primary/40" />
    </footer>
  );
}
