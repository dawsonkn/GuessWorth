import GameBoard from "../components/GameBoard";
import { useGame } from "../hooks/useGame";

export default function Daily() {
  const state = useGame("daily");
  if (state.loading && !state.game) return <p className="py-20 text-center font-semibold">Loading today's items…</p>;
  if (!state.game)
    return (
      <div className="py-20 text-center">
        <p className="font-display text-2xl font-bold">No game yet</p>
        <p className="text-ink-soft">{state.error ?? "Check back soon."}</p>
      </div>
    );
  return <GameBoard state={state} />;
}
