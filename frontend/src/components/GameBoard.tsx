import { AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { useGame } from "../hooks/useGame";
import { api } from "../services/api";
import type { Stats } from "../types";
import { CATEGORY_META } from "../utils/categories";
import { coinsForPoints } from "../utils/score";
import { useCountdown } from "../utils/time";
import CoinBurst, { type Burst } from "./CoinBurst";
import ConsoleLayout from "./ConsoleLayout";
import GameCard from "./GameCard";
import PiggyBank, { CountUp } from "./PiggyBank";
import PriceInput from "./PriceInput";
import ProgressBar from "./ProgressBar";
import ResultsModal from "./ResultsModal";
import ScoreReveal from "./ScoreReveal";

/** Shared play surface for Daily and Unlimited. */
export default function GameBoard({ state, onPlayAgain }: { state: ReturnType<typeof useGame>; onPlayAgain?: () => void }) {
  const { game, results, summary, error, submitting, revealing, currentIndex, total, submitGuess, next } = state;
  const [stats, setStats] = useState<Stats | null>(null);
  const [showResults, setShowResults] = useState(false);
  const countdown = useCountdown(game?.next_game_at ?? null);

  // The bank lags behind the real total until the coins land.
  const [bank, setBank] = useState(total);
  const [burst, setBurst] = useState<Burst | null>(null);
  const [bounce, setBounce] = useState(0);
  const animated = useRef<string | null>(null);
  const totalRef = useRef(total);
  totalRef.current = total;

  useEffect(() => {
    if (!revealing) {
      setBank(total);
      return;
    }
    if (animated.current === revealing) return;
    animated.current = revealing;
    const count = coinsForPoints(results[revealing]?.points ?? 0);
    const t = window.setTimeout(() => setBurst({ key: revealing, count }), 750);
    return () => window.clearTimeout(t);
  }, [revealing, total, results]);

  const onCoinsLanded = useCallback(() => {
    setBurst(null);
    setBank(totalRef.current);
    setBounce((b) => b + 1);
  }, []);

  const closeResults = useCallback(() => setShowResults(false), []);

  useEffect(() => {
    api.stats().then(setStats).catch(() => undefined);
    if (summary) setShowResults(true);
  }, [summary]);

  if (!game) return null;
  const index = Math.min(currentIndex, game.items.length - 1);
  const item = game.items[index];
  const meta = CATEGORY_META[item.category];
  const reveal = revealing ? results[revealing] : null;
  const ordered = game.items.map((i) => results[i.id]).filter(Boolean);
  const last = ordered.length ? ordered[ordered.length - 1] : null;
  const landed = bank === total;
  const caption = last && landed ? `+${last.points} on the last guess` : "Feed the pig";

  return (
    <>
      <ConsoleLayout
        hud={{
          total: (
            <>
              <CountUp value={bank} />
              <span className="text-sm text-ink-soft">/{game.max_points}</span>
            </>
          ),
          caption: last && landed ? `+${last.points} last guess` : "Feed the pig",
          bounceKey: bounce,
        }}
        playfield={
          <>
            {/* Top bar: category + progress */}
            <div className="flex items-center justify-between gap-4 border-b-4 border-frame/40 px-5 py-4 lg:px-8">
              <p className="flex min-w-0 items-center gap-2 font-pixel text-base text-cream/80 lg:text-lg">
                {summary ? (
                  "Game over"
                ) : (
                  <>
                    <span aria-hidden className="size-2.5 shrink-0" style={{ background: meta.color }} />
                    <span className="truncate">{meta.label}</span>
                    <span className="shrink-0 whitespace-nowrap text-cream/50">· {index + 1}/{game.items.length}</span>
                  </>
                )}
              </p>
              <ProgressBar items={game.items} results={results} currentIndex={currentIndex} />
            </div>

            <div className="flex flex-1 flex-col items-center justify-center gap-8 px-5 py-8 lg:px-10">
              {summary && !reveal ? (
                <div className="flex flex-col items-center gap-6 text-center text-cream">
                  <p className="font-pixel text-lg text-cream/70">{summary.number ? `GuessWorth #${summary.number}` : "Unlimited round"}</p>
                  <p className="font-display text-5xl tabular-nums tracking-tighter lg:text-7xl">
                    {summary.total_points}
                    <span className="text-xl text-cream/50 lg:text-2xl">/{summary.max_points}</span>
                  </p>
                  <p className="font-display text-base text-sun lg:text-lg">{summary.rank_title}</p>
                  <button onClick={() => setShowResults(true)} className="btn-sun h-14 w-full max-w-[320px] font-display text-sm">
                    View results
                  </button>
                  {onPlayAgain ? (
                    <button onClick={onPlayAgain} className="h-14 w-full max-w-[320px] bg-brick font-display text-sm text-white">
                      Play again
                    </button>
                  ) : (
                    game.next_game_at && (
                      <p className="font-pixel text-lg text-cream/70">
                        Next game in <span className="font-display text-base tabular-nums text-cream">{countdown}</span>
                      </p>
                    )
                  )}
                </div>
              ) : (
                <>
                  <GameCard item={item} compact={!!reveal} />
                  {reveal ? (
                    <ScoreReveal key={reveal.item_id} result={reveal} onNext={next} isLast={currentIndex === game.items.length - 1} />
                  ) : (
                    <PriceInput key={item.id} onSubmit={submitGuess} disabled={submitting} />
                  )}
                </>
              )}
              {error && <p className="bg-brick px-3 py-2 text-center font-pixel text-base text-white">{error}</p>}
            </div>
          </>
        }
        aside={<PiggyBank total={bank} max={game.max_points} caption={caption} bounceKey={bounce} />}
        stats={[
          { label: "Streak", value: `x${stats?.current_streak ?? 0}` },
          { label: "Best", value: stats?.best_score ?? 0 },
        ]}
      />
      <CoinBurst burst={burst} onDone={onCoinsLanded} />
      <AnimatePresence>
        {summary && showResults && (
          <ResultsModal
            summary={summary}
            nextGameAt={game.next_game_at}
            onPlayAgain={onPlayAgain}
            onClose={closeResults}
          />
        )}
      </AnimatePresence>
    </>
  );
}
