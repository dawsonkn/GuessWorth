import { AnimatePresence } from "framer-motion";
import type { useGame } from "../hooks/useGame";
import GameCard from "./GameCard";
import PriceInput from "./PriceInput";
import ProgressBar from "./ProgressBar";
import ResultsModal from "./ResultsModal";
import ScoreReveal from "./ScoreReveal";

/** Shared play surface for Daily and Unlimited. */
export default function GameBoard({ state, onPlayAgain }: { state: ReturnType<typeof useGame>; onPlayAgain?: () => void }) {
  const { game, results, summary, error, submitting, revealing, currentIndex, total, submitGuess, next } = state;
  if (!game) return null;
  const item = game.items[Math.min(currentIndex, game.items.length - 1)];
  const reveal = revealing ? results[revealing] : null;

  return (
    <div className="space-y-5">
      <ProgressBar items={game.items} results={results} currentIndex={currentIndex} total={total} max={game.max_points} />
      <AnimatePresence mode="wait">
        <GameCard key={item.id} item={item} index={game.items.indexOf(item)} count={game.items.length} />
      </AnimatePresence>
      {reveal ? (
        <ScoreReveal key={reveal.item_id} result={reveal} onNext={next} isLast={currentIndex === game.items.length - 1} />
      ) : (
        !summary && <PriceInput key={item.id} onSubmit={submitGuess} disabled={submitting} />
      )}
      {error && <p className="rounded-xl bg-tag/10 p-3 text-center font-semibold text-tag-dark">{error}</p>}
      {summary && <ResultsModal summary={summary} nextGameAt={game.next_game_at} onPlayAgain={onPlayAgain} />}
    </div>
  );
}
