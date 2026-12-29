import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { GameSummary } from "../types";
import { colorForPoints } from "../utils/score";
import { buildShareText, shareResult } from "../utils/share";
import { useCountdown } from "../utils/time";

export default function ResultsModal({
  summary,
  nextGameAt,
  onPlayAgain,
  onClose,
}: {
  summary: GameSummary;
  nextGameAt: string | null;
  onPlayAgain?: () => void;
  onClose: () => void;
}) {
  const countdown = useCountdown(nextGameAt);
  const [shareState, setShareState] = useState<string | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function share() {
    const outcome = await shareResult(buildShareText(summary));
    setShareState(outcome === "copied" ? "Copied!" : outcome === "shared" ? "Shared!" : "Couldn't share");
    window.setTimeout(() => setShareState(null), 2000);
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-end bg-ink/60 sm:place-items-center sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="results-title"
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        className="relative max-h-[100dvh] w-full max-w-md overflow-y-auto border-[10px] border-frame bg-sand p-6 pt-8 text-center sm:p-8"
      >
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          aria-label="Close results"
          className="absolute right-2 top-2 grid size-11 place-items-center hover:bg-ink/10"
        >
          <svg viewBox="0 0 25 25" className="size-4" aria-hidden shapeRendering="crispEdges">
            {[[0, 0], [4, 0], [1, 1], [3, 1], [2, 2], [1, 3], [3, 3], [0, 4], [4, 4]].map(([x, y]) => (
              <rect key={`${x}${y}`} x={x * 5} y={y * 5} width={5} height={5} fill="currentColor" />
            ))}
          </svg>
        </button>

        <p className="font-pixel text-base text-ink-soft">{summary.number ? `GuessWorth #${summary.number}` : "Unlimited round"}</p>
        <p className="mt-4 font-display text-5xl tabular-nums tracking-tighter">
          {summary.total_points}
          <span className="text-xl text-ink-soft">/{summary.max_points}</span>
        </p>
        <h2 id="results-title" className="mt-5 font-display text-base leading-7 text-brick sm:text-lg">
          {summary.rank_title}
        </h2>
        <p className="mt-1 text-2xl leading-7 text-ink-soft">{summary.rank_blurb}</p>

        <ol className="mx-auto mt-6 flex w-fit gap-1.5" aria-label="Your results">
          {summary.results.map((r) => (
            <li key={r.item_id} className="bevel size-8" style={{ background: colorForPoints(r.points) }}>
              <span className="sr-only">{r.points} points</span>
            </li>
          ))}
        </ol>

        <div className="mt-7 flex flex-col gap-3">
          <button onClick={share} className="btn-sun h-14 font-display text-sm">
            {shareState ?? "Share result"}
          </button>
          {onPlayAgain && (
            <button onClick={onPlayAgain} className="h-14 bg-brick font-display text-sm text-white">
              Play again
            </button>
          )}
          <Link to="/stats" className="grid h-12 place-items-center font-display text-xs hover:bg-ink/5">
            High scores
          </Link>
        </div>

        {nextGameAt && (
          <p className="mt-4 border-t-4 border-frame pt-4 font-pixel text-base">
            Next game in <span className="font-display text-sm tabular-nums">{countdown}</span>
          </p>
        )}
      </motion.div>
    </motion.div>
  );
}
