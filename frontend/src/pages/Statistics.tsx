import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { api } from "../services/api";
import type { Stats } from "../types";

function Tile({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border-2 border-ink bg-paper p-4 text-center tag-shadow-sm">
      <p className="font-display text-3xl font-extrabold tabular-nums">{value}</p>
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{label}</p>
    </div>
  );
}

export default function Statistics() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    api.stats().then(setStats).catch(() => setError(true));
  }, []);

  if (error) return <p className="py-20 text-center">Couldn't load your stats.</p>;
  if (!stats) return <p className="py-20 text-center font-semibold">Loading…</p>;

  const max = Math.max(1, ...Object.values(stats.distribution));
  return (
    <section className="space-y-6 py-4">
      <h1 className="font-display text-3xl font-extrabold">Your stats</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label="Played" value={stats.games_played} />
        <Tile label="Streak" value={`🔥 ${stats.current_streak}`} />
        <Tile label="Best streak" value={stats.max_streak} />
        <Tile label="Avg score" value={stats.average_score} />
      </div>
      <div className="space-y-2 rounded-3xl border-2 border-ink bg-paper p-5 tag-shadow">
        <h2 className="font-display text-lg font-bold">Score distribution</h2>
        {Object.entries(stats.distribution).map(([bucket, count]) => (
          <div key={bucket} className="flex items-center gap-3 text-sm">
            <span className="w-16 shrink-0 font-semibold tabular-nums text-ink-soft">{bucket}</span>
            <div className="h-6 flex-1">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(6, (count / max) * 100)}%` }}
                className={`flex h-full items-center justify-end rounded-md px-2 text-xs font-bold ${count ? "bg-tag text-cream" : "bg-line"}`}
              >
                {count}
              </motion.div>
            </div>
          </div>
        ))}
      </div>
      <p className="text-center text-sm text-ink-soft">Best score: {stats.best_score}/700</p>
    </section>
  );
}
