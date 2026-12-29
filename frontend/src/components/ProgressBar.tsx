import { motion } from "framer-motion";
import type { GuessResult, PublicItem } from "../types";

function colorFor(points: number) {
  if (points >= 90) return "bg-mint";
  if (points >= 70) return "bg-sun";
  if (points >= 40) return "bg-peach";
  return "bg-tag";
}

export default function ProgressBar({
  items,
  results,
  currentIndex,
  total,
  max,
}: {
  items: PublicItem[];
  results: Record<string, GuessResult>;
  currentIndex: number;
  total: number;
  max: number;
}) {
  return (
    <div className="flex items-center gap-3">
      <ol className="flex flex-1 gap-1.5" aria-label="Progress">
        {items.map((item, i) => {
          const r = results[item.id];
          return (
            <li key={item.id} className="relative h-3 flex-1 overflow-hidden rounded-full border-2 border-ink bg-paper">
              {r && (
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  className={`absolute inset-0 origin-left ${colorFor(r.points)}`}
                />
              )}
              {!r && i === currentIndex && <span className="absolute inset-0 animate-pulse bg-ink/15" />}
              <span className="sr-only">{r ? `Item ${i + 1}: ${r.points} points` : `Item ${i + 1}`}</span>
            </li>
          );
        })}
      </ol>
      <span className="min-w-[4.5rem] text-right font-display text-sm font-bold tabular-nums">
        {total}
        <span className="text-ink-soft">/{max}</span>
      </span>
    </div>
  );
}
