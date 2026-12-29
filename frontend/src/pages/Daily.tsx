import GameBoard from "../components/GameBoard";
import ScreenMessage from "../components/ScreenMessage";
import { useGame } from "../hooks/useGame";

export default function Daily() {
  const state = useGame("daily");
  if (state.loading && !state.game) return <ScreenMessage title="Loading…" />;
  if (!state.game) return <ScreenMessage title="No game yet">{state.error ?? "Check back soon."}</ScreenMessage>;
  return <GameBoard state={state} />;
}
