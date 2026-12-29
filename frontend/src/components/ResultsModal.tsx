import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { GameSummary } from "../types";
import { buildShareText, shareResult } from "../utils/share";
import { useCountdown } from "../utils/time";

export default function ResultsModal({
  summary,
  nextGameAt,
  onPlayAgain,
}: {
  summary: GameSummary;
  nextGameAt: string | null;
  onPlayAgain?: () => void;
}) {
  const countdown = useCountdown(nextGameAt);
  const [shareState, setShareState] = useState<string | null>(null);

  async function share() {
    const outcome = await shareResult(buildShareText(summary));
    setShareState(outcome === "copied" ? "Copied to clipboard!" : outcome === "shared" ? "Shared!" : "Couldn't share");
    window.setTimeout(() => setShareState(null), 2000);
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-30 grid place-items-end bg-ink/50 p-3 sm:place-items-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="results-title"
      >
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 240, damping: 24 }}
          className="w-full max-w-md space-y-5 rounded-3xl border-2 border-ink bg-paper p-6 text-center tag-shadow"
        >
          <p className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
            {summary.number ? `GuessWorth #${summary.number}` : "Unlimited round"}
          </p>
          <div>
            <motion.p
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 12, delay: 0.15 }}
              className="font-display text-6xl font-extrabold tabular-nums"
            >
              {summary.total_points}
              <span className="text-2xl text-ink-soft">/{summary.max_points}</span>
            </motion.p>
            <h2 id="results-title" className="mt-2 font-display text-2xl font-extrabold text-tag">
              {summary.rank_title}
            </h2>
            <p className="text-ink-soft">{summary.rank_blurb}</p>
          </div>

          <p className="text-3xl tracking-widest" aria-label="Your results as emoji">
            {summary.results.map((r) => r.emoji).join("")}
          </p>

          <div className="grid gap-2">
            <motion.button
              whileTap={{ y: 3 }}
              onClick={share}
              className="rounded-2xl border-2 border-ink bg-tag py-3 font-display text-lg font-extrabold text-cream tag-shadow-sm"
            >
              {shareState ?? "Share result"}
            </motion.button>
            {onPlayAgain && (
              <button onClick={onPlayAgain} className="rounded-2xl border-2 border-ink bg-sun py-3 font-display text-lg font-extrabold">
                Play another round
              </button>
            )}
            <Link to="/stats" className="rounded-2xl border-2 border-ink py-3 font-display font-bold hover:bg-cream">
              View stats
            </Link>
          </div>

          {nextGameAt && (
            <p className="text-sm text-ink-soft">
              Next GuessWorth in <span className="font-display font-bold tabular-nums text-ink">{countdown}</span>
            </p>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
