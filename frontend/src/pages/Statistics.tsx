import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import ConsoleLayout from "../components/ConsoleLayout";
import PiggyBank from "../components/PiggyBank";
import ScreenMessage from "../components/ScreenMessage";
import { api } from "../services/api";
import type { Stats } from "../types";

const BAR_COLORS = ["#B4472F", "#B4472F", "#D9A32E", "#D9A32E", "#77803A", "#77803A", "#3F7F7A"];

export default function Statistics() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    api.stats().then(setStats).catch(() => setError(true));
  }, []);

  if (error) return <ScreenMessage title="Couldn't load stats" />;
  if (!stats) return <ScreenMessage title="Loading…" />;

  const entries = Object.entries(stats.distribution);
  const max = Math.max(1, ...entries.map(([, c]) => c));

  return (
    <ConsoleLayout
      hud={{ total: stats.best_score, caption: "Best score" }}
      playfield={
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-5 py-10 text-cream sm:px-8">
          <h1 className="font-display text-lg lg:text-2xl">High scores</h1>
          <p className="font-pixel text-base text-cream/75">Score distribution</p>
          <ul className="flex flex-col gap-3">
            {entries.map(([bucket, count], i) => {
              const blocks = count ? Math.max(1, Math.round((count / max) * 10)) : 0;
              return (
                <li key={bucket} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 font-pixel text-sm tabular-nums text-cream/80 lg:w-24 lg:text-base">{bucket}</span>
                  <div className="flex flex-1 gap-0.5">
                    {Array.from({ length: blocks }, (_, b) => (
                      <motion.span
                        key={b}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 + b * 0.03 }}
                        className="block size-5 sm:size-7 lg:size-9"
                        style={{ background: BAR_COLORS[i] }}
                      />
                    ))}
                  </div>
                  <span className="w-6 shrink-0 text-right font-display text-xs tabular-nums">{count}</span>
                </li>
              );
            })}
          </ul>
        </div>
      }
      aside={<PiggyBank label="Best score" total={stats.best_score} max={700} caption={`Average ${stats.average_score}`} />}
      stats={[
        { label: "Played", value: stats.games_played },
        { label: "Streak", value: `x${stats.current_streak}` },
        { label: "Best streak", value: `x${stats.max_streak}` },
      ]}
    />
  );
}
