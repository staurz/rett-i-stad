"use client";

import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface RevealButtonProps {
  onReveal: () => void;
  disabled?: boolean;
}

export function RevealButton({ onReveal, disabled }: RevealButtonProps) {
  const { t } = useI18n();

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onReveal}
      disabled={disabled}
      className="text-muted-foreground"
    >
      <Eye className="h-4 w-4 mr-1" />
      {t("game.revealAnswer")}
    </Button>
  );
}
