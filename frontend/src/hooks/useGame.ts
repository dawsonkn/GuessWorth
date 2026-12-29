import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError, api } from "../services/api";
import type { Game, GameSummary, GuessResult } from "../types";

type Mode = "daily" | "unlimited";

export function useGame(mode: Mode, enabled = true) {
  const [game, setGame] = useState<Game | null>(null);
  const [results, setResults] = useState<Record<string, GuessResult>>({});
  const [summary, setSummary] = useState<GameSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  /** Item whose reveal is on screen; we hold it there until the player taps Next. */
  const [revealing, setRevealing] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSummary(null);
    setRevealing(null);
    try {
      const g = mode === "daily" ? await api.daily() : await api.newUnlimited();
      setGame(g);
      setResults(Object.fromEntries(g.results.map((r) => [r.item_id, r])));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not load the game");
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    if (enabled) void load();
  }, [enabled, load]);

  const currentIndex = useMemo(() => {
    if (!game) return 0;
    if (revealing) return game.items.findIndex((i) => i.id === revealing);
    const idx = game.items.findIndex((i) => !results[i.id]);
    return idx === -1 ? game.items.length : idx;
  }, [game, results, revealing]);

  const done = !!game && Object.keys(results).length === game.items.length && !revealing;

  const fetchSummary = useCallback(async () => {
    if (!game) return;
    const s = game.mode === "daily" ? await api.dailySummary(game.game_id) : await api.unlimitedSummary(game.game_id);
    setSummary(s);
  }, [game]);

  useEffect(() => {
    if (done && !summary) void fetchSummary().catch(() => setError("Could not load your results"));
  }, [done, summary, fetchSummary]);

  const submitGuess = useCallback(
    async (guessCents: number) => {
      if (!game || submitting) return;
      const item = game.items[currentIndex];
      if (!item) return;
      setSubmitting(true);
      setError(null);
      try {
        const r = await api.guess(game.game_id, item.id, guessCents);
        setResults((prev) => ({ ...prev, [item.id]: r }));
        setRevealing(item.id);
      } catch (e) {
        if (e instanceof ApiError && e.status === 409) await load(); // already guessed elsewhere: resync
        else setError(e instanceof ApiError ? e.message : "Could not submit your guess");
      } finally {
        setSubmitting(false);
      }
    },
    [game, currentIndex, submitting, load],
  );

  const next = useCallback(() => setRevealing(null), []);
  const total = Object.values(results).reduce((sum, r) => sum + r.points, 0);

  return { game, results, summary, error, loading, submitting, revealing, currentIndex, done, total, submitGuess, next, reload: load };
}
