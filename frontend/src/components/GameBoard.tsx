import { useEffect, useState } from "react";
import type { useGame } from "../hooks/useGame";
import { api } from "../services/api";
import type { Stats } from "../types";
import BlockStack from "./BlockStack";
import ConsoleLayout from "./ConsoleLayout";
import GameCard from "./GameCard";
import PiggyBank from "./PiggyBank";
import { FallingPiece } from "./Playfield";
import PriceInput from "./PriceInput";
import ProgressBar from "./ProgressBar";
import ResultsModal from "./ResultsModal";
import ScoreReveal from "./ScoreReveal";

/** Shared play surface for Daily and Unlimited. */
export default function GameBoard({ state, onPlayAgain }: { state: ReturnType<typeof useGame>; onPlayAgain?: () => void }) {
  const { game, results, summary, error, submitting, revealing, currentIndex, total, submitGuess, next } = state;
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.stats().then(setStats).catch(() => undefined);
  }, [summary]);

  if (!game) return null;
  const index = Math.min(currentIndex, game.items.length - 1);
  const item = game.items[index];
  const reveal = revealing ? results[revealing] : null;
  const ordered = game.items.map((i) => results[i.id]).filter(Boolean);
  const last = ordered.length ? ordered[ordered.length - 1] : null;
  const answered = ordered.length;

  return (
    <>
      <ConsoleLayout
        hud={{
          total: (
            <>
              {total}
              <span className="text-sm text-ink-soft">/{game.max_points}</span>
            </>
          ),
          caption: last ? `+${last.points} last` : "Feed the pig",
          coinKey: last?.item_id,
          extra: <ProgressBar items={game.items} results={results} currentIndex={currentIndex} />,
        }}
        playfield={
          <>
            <FallingPiece dropKey={item.id} color={index} />
            <div className="flex flex-1 flex-col items-center justify-center gap-6 px-5 py-6 sm:px-10">
              <GameCard item={item} index={index} count={game.items.length} compact={!!reveal} />
              {reveal ? (
                <ScoreReveal key={reveal.item_id} result={reveal} onNext={next} isLast={currentIndex === game.items.length - 1} />
              ) : (
                !summary && <PriceInput key={item.id} onSubmit={submitGuess} disabled={submitting} />
              )}
              {error && <p className="bg-brick px-3 py-2 text-center font-pixel text-base text-white">{error}</p>}
            </div>
            <BlockStack results={ordered} />
          </>
        }
        aside={<PiggyBank total={total} max={game.max_points} lastGain={last?.points ?? null} coinKey={last?.item_id} />}
        stats={[
          { label: "Streak", value: `x${stats?.current_streak ?? 0}` },
          { label: "Item", value: `${String(Math.min(answered + (reveal ? 0 : 1), game.items.length)).padStart(2, "0")}/${String(game.items.length).padStart(2, "0")}` },
          { label: "Best", value: stats?.best_score ?? 0 },
        ]}
      />
      {summary && <ResultsModal summary={summary} nextGameAt={game.next_game_at} onPlayAgain={onPlayAgain} />}
    </>
  );
}
