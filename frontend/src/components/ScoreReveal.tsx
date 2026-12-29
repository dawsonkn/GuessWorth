import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect } from "react";
import type { GuessResult } from "../types";
import { formatCents } from "../utils/money";

function CountUp({ cents }: { cents: number }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => formatCents(Math.round(v)));
  useEffect(() => {
    const controls = animate(mv, cents, { duration: 1, ease: [0.16, 1, 0.3, 1] });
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
  const off = result.difference_cents > 0 ? "Too high" : result.difference_cents < 0 ? "Too low" : "Exact";
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex w-full max-w-[380px] flex-col items-center gap-4 text-center text-cream"
      role="status"
      aria-live="polite"
    >
      <div>
        <p className="font-pixel text-base text-cream/70">Actual price</p>
        <p className="font-display text-2xl tabular-nums text-sun sm:text-[28px]">
          <CountUp cents={result.actual_cents} />
        </p>
      </div>

      <div className="flex w-full items-stretch gap-2">
        <motion.div
          initial={{ scale: 0, rotate: -12 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 14, delay: 0.6 }}
          id="points-badge"
          className="bevel grid w-24 shrink-0 place-items-center bg-sun py-2 text-ink"
        >
          <span className="font-display text-lg">+{result.points}</span>
          <span className="font-pixel text-xs">points</span>
        </motion.div>
        <dl className="flex flex-1 flex-col justify-center gap-1 bg-cream/10 px-3 py-2 text-left">
          <div className="flex justify-between gap-2">
            <dt className="font-pixel text-sm text-cream/70">You</dt>
            <dd className="font-display text-xs tabular-nums">{formatCents(result.guess_cents)}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="font-pixel text-sm text-cream/70">{off}</dt>
            <dd className="font-display text-xs tabular-nums">{result.percent_off}%</dd>
          </div>
        </dl>
      </div>

      <p className="font-display text-sm">
        {result.emoji} {verdict(result.points)}
      </p>
      {result.fun_fact && <p className="text-xl leading-6 text-cream/80">{result.fun_fact}</p>}
      {result.source_url && (
        <a href={result.source_url} target="_blank" rel="noopener noreferrer nofollow" className="font-pixel text-sm text-cream/70 underline">
          Price source
        </a>
      )}

      <button onClick={onNext} autoFocus className="btn-sun h-14 w-full font-display text-sm sm:text-base">
        {isLast ? "See results" : "Next item"}
      </button>
    </motion.div>
  );
}
