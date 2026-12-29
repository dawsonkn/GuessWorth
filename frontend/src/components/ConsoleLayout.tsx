import type { ReactNode } from "react";
import { PigSvg } from "./PiggyBank";
import Playfield from "./Playfield";
import StatRows from "./StatRows";

/**
 * Playfield + side panel.
 *  - md and up: playfield on the left, piggy bank + stats column on the right.
 *  - mobile: compact HUD above the playfield, stats rows below it.
 */
export default function ConsoleLayout({
  playfield,
  aside,
  stats,
  hud,
}: {
  playfield: ReactNode;
  aside: ReactNode;
  stats: { label: string; value: string | number }[];
  hud: { total: ReactNode; caption?: ReactNode; coinKey?: string | number; extra?: ReactNode };
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-stretch md:gap-8">
      {/* Mobile HUD */}
      <div className="flex items-center gap-3 md:hidden">
        <PigSvg className="w-16 shrink-0" coinKey={hud.coinKey} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-2xl tabular-nums">{hud.total}</p>
          {hud.caption && <p className="truncate font-pixel text-base text-teal-dark">{hud.caption}</p>}
        </div>
        {hud.extra}
      </div>

      <Playfield>{playfield}</Playfield>

      <aside className="hidden min-w-0 flex-1 flex-col justify-between gap-8 md:flex">
        {aside}
        <StatRows rows={stats} />
      </aside>

      <StatRows rows={stats} className="md:hidden" />
    </div>
  );
}
