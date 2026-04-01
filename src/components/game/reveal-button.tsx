import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";

interface RevealButtonProps {
  onReveal: () => void;
  disabled?: boolean;
}

export function RevealButton({ onReveal, disabled }: RevealButtonProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onReveal}
      disabled={disabled}
      className="text-muted-foreground"
    >
      <Eye className="h-4 w-4 mr-1" />
      Reveal Answer (0 pts)
    </Button>
  );
}
