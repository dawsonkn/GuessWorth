import { motion } from "framer-motion";
import type { GuessResult } from "../types";

export function colorForPoints(points: number) {
  if (points >= 90) return "#3F7F7A";
  if (points >= 70) return "#77803A";
  if (points >= 40) return "#D9A32E";
  return "#B4472F";
}

/** Each guess drops a row of blocks: one block per 10 points earned. */
export default function BlockStack({ results }: { results: GuessResult[] }) {
  return (
    <div className="flex flex-col-reverse" aria-label="Score blocks">
      {results.map((r) => {
        const filled = Math.max(1, Math.round(r.points / 10));
        return (
          <motion.div
            key={r.item_id}
            initial={{ y: "-60cqw", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 180, damping: 18 }}
            className="grid grid-cols-10"
          >
            {Array.from({ length: 10 }, (_, i) => (
              <span
                key={i}
                className={i < filled ? "block m-px aspect-square" : "m-px aspect-square"}
                style={i < filled ? { background: colorForPoints(r.points) } : undefined}
              />
            ))}
            <span className="sr-only">{r.points} points</span>
          </motion.div>
        );
      })}
    </div>
  );
}
