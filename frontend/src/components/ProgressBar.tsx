import type { GuessResult, PublicItem } from "../types";
import { colorForPoints } from "../utils/score";

/** Seven little tiles: one per item, coloured once guessed. */
export default function ProgressBar({
  items,
  results,
  currentIndex,
  className = "",
}: {
  items: PublicItem[];
  results: Record<string, GuessResult>;
  currentIndex: number;
  className?: string;
}) {
  return (
    <ol className={`flex gap-1 ${className}`} aria-label="Progress">
      {items.map((item, i) => {
        const r = results[item.id];
        return (
          <li
            key={item.id}
            className={`size-3.5 ${r ? "bevel" : i === currentIndex ? "animate-pulse bg-ink/40" : "bg-muted"}`}
            style={r ? { background: colorForPoints(r.points) } : undefined}
          >
            <span className="sr-only">{r ? `Item ${i + 1}: ${r.points} points` : `Item ${i + 1}`}</span>
          </li>
        );
      })}
    </ol>
  );
}
