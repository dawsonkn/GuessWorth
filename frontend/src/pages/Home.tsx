import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ConsoleLayout from "../components/ConsoleLayout";
import PiggyBank from "../components/PiggyBank";
import { api } from "../services/api";
import type { Stats } from "../types";
import { useCountdown } from "../utils/time";

const steps = ["7 real items a day", "Guess each price once", "Closer = more coins"];

function nextMidnightUtc() {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1)).toISOString();
}

export default function Home() {
  const [stats, setStats] = useState<Stats | null>(null);
  const countdown = useCountdown(stats?.played_today ? nextMidnightUtc() : null);
  useEffect(() => {
    api.stats().then(setStats).catch(() => undefined);
  }, []);

  return (
    <ConsoleLayout
      hud={{ total: stats?.best_score ?? 0, caption: "Best score" }}
      playfield={
        <div className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-10 text-center text-cream lg:gap-10">
          <span aria-hidden className="text-[96px] leading-none lg:text-[128px]">🏷️</span>
          <h1 className="font-display text-lg leading-9 lg:text-3xl lg:leading-[3rem]">
            Seven items.
            <br />
            <span className="text-sun">What are they worth?</span>
          </h1>
          <Link to="/daily" className="btn-sun grid h-16 w-full max-w-[380px] place-items-center font-display text-base">
            {stats?.played_today ? "See today's score" : "Start game"}
          </Link>
          {stats?.played_today ? (
            <p className="font-pixel text-lg text-cream/70">
              Next game in <span className="font-display text-base tabular-nums text-cream">{countdown}</span>
            </p>
          ) : (
            <ul className="flex flex-col gap-2 font-pixel text-base text-cream/80 lg:text-lg">
              {steps.map((s) => (
                <li key={s} className="flex items-center justify-center gap-2">
                  <span aria-hidden className="size-2 bg-sun" />
                  {s}
                </li>
              ))}
            </ul>
          )}
        </div>
      }
      aside={<PiggyBank label="Best score" total={stats?.best_score ?? 0} max={700} />}
      stats={[
        { label: "Streak", value: `x${stats?.current_streak ?? 0}` },
        { label: "Played", value: stats?.games_played ?? 0 },
      ]}
    />
  );
}
