"use client";

import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t py-4 text-center text-sm text-muted-foreground">
      {t("app.madeFor")}
    </footer>
  );
}
