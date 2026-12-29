import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import BlockStack from "../components/BlockStack";
import ConsoleLayout from "../components/ConsoleLayout";
import PiggyBank from "../components/PiggyBank";
import { FallingPiece } from "../components/Playfield";
import { api } from "../services/api";
import type { GuessResult, Stats } from "../types";

const steps = ["7 real items a day", "Guess each price once", "Closer = more points"];

// Decorative stack for the title screen.
const demoStack = [95, 72, 48, 100, 30].map((points, i) => ({ item_id: `demo-${i}`, points }) as GuessResult);

export default function Home() {
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => {
    api.stats().then(setStats).catch(() => undefined);
  }, []);

  return (
    <ConsoleLayout
      hud={{ total: stats?.best_score ?? 0, caption: "Best score" }}
      playfield={
        <>
          <FallingPiece dropKey="home" />
          <div className="flex flex-1 flex-col items-center justify-center gap-7 px-6 py-8 text-center text-cream">
            <span aria-hidden className="text-[88px] leading-none">🏷️</span>
            <h1 className="font-display text-base leading-8 sm:text-lg">
              Seven items.
              <br />
              <span className="text-sun">What are they worth?</span>
            </h1>
            <Link to="/daily" className="btn-sun grid h-16 w-full max-w-[320px] place-items-center font-display text-base">
              {stats?.played_today ? "See today's score" : "Start game"}
            </Link>
            <ul className="flex flex-col gap-1.5 font-pixel text-base text-cream/80">
              {steps.map((s) => (
                <li key={s} className="flex items-center justify-center gap-2">
                  <span aria-hidden className="size-2 bg-sun" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <BlockStack results={demoStack} />
        </>
      }
      aside={<PiggyBank label="Best score" total={stats?.best_score ?? 0} max={700} />}
      stats={[
        { label: "Streak", value: `x${stats?.current_streak ?? 0}` },
        { label: "Played", value: stats?.games_played ?? 0 },
        { label: "Average", value: stats?.average_score ?? 0 },
      ]}
    />
  );
}
