import { cn } from "@/lib/utils";

interface ScoreDisplayProps {
  score: number;
  show: boolean;
  correctAnswer: string;
  wasCorrect: boolean;
  distanceKm?: number;
}

export function ScoreDisplay({ score, show, correctAnswer, wasCorrect, distanceKm }: ScoreDisplayProps) {
  if (!show) return null;

  return (
    <div className={cn(
      "rounded-lg p-4 text-center space-y-1",
      wasCorrect ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
    )}>
      <p className="text-2xl font-bold">+{score} pts</p>
      {!wasCorrect && (
        <p className="text-sm">
          Correct answer: <strong>{correctAnswer}</strong>
        </p>
      )}
      {distanceKm !== undefined && (
        <p className="text-sm">
          {distanceKm === 0 ? "Exact location!" : `${distanceKm} km away`}
        </p>
      )}
    </div>
  );
}
