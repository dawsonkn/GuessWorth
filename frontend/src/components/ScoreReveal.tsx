import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect } from "react";
import type { GuessResult } from "../types";
import { formatCents } from "../utils/money";

function CountUp({ cents }: { cents: number }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => formatCents(Math.round(v)));
  useEffect(() => {
    const controls = animate(mv, cents, { duration: 1.1, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [cents, mv]);
  return <motion.span>{text}</motion.span>;
}

function verdict(points: number) {
  if (points === 100) return "Nailed it!";
  if (points >= 90) return "So close!";
  if (points >= 70) return "Not bad";
  if (points >= 40) return "Getting warm";
  if (points > 0) return "Yikes";
  return "Way off";
}

export default function ScoreReveal({ result, onNext, isLast }: { result: GuessResult; onNext: () => void; isLast: boolean }) {
  const over = result.difference_cents > 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4 rounded-3xl border-2 border-ink bg-paper p-5 tag-shadow"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-ink-soft">Actual price</p>
          <p className="font-display text-4xl font-extrabold tabular-nums sm:text-5xl">
            <CountUp cents={result.actual_cents} />
          </p>
        </div>
        <motion.div
          initial={{ scale: 0, rotate: -25 }}
          animate={{ scale: 1, rotate: -6 }}
          transition={{ type: "spring", stiffness: 380, damping: 14, delay: 0.9 }}
          className="grid h-20 w-20 shrink-0 place-items-center rounded-full border-2 border-ink bg-sun text-center font-display tag-shadow-sm"
        >
          <span>
            <span className="block text-2xl font-extrabold leading-none">+{result.points}</span>
            <span className="text-[11px] font-bold">points</span>
          </span>
        </motion.div>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl bg-cream p-3">
          <dt className="text-ink-soft">Your guess</dt>
          <dd className="font-display text-lg font-bold tabular-nums">{formatCents(result.guess_cents)}</dd>
        </div>
        <div className="rounded-2xl bg-cream p-3">
          <dt className="text-ink-soft">{over ? "Too high by" : result.difference_cents < 0 ? "Too low by" : "Difference"}</dt>
          <dd className="font-display text-lg font-bold tabular-nums">
            {formatCents(Math.abs(result.difference_cents))} <span className="text-ink-soft">({result.percent_off}%)</span>
          </dd>
        </div>
      </dl>

      <p className="font-display text-xl font-bold">
        {result.emoji} {verdict(result.points)}
      </p>
      {result.fun_fact && <p className="text-ink-soft">💡 {result.fun_fact}</p>}
      {result.source_url && (
        <a href={result.source_url} target="_blank" rel="noopener noreferrer nofollow" className="text-sm underline">
          Price source
        </a>
      )}

      <motion.button
        whileTap={{ y: 3 }}
        onClick={onNext}
        autoFocus
        className="w-full rounded-2xl border-2 border-ink bg-ink py-3 font-display text-lg font-extrabold text-cream"
      >
        {isLast ? "See results" : "Next item →"}
      </motion.button>
    </motion.div>
  );
}
