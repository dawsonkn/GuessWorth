import type { ReactNode } from "react";
import { PigSvg } from "./PiggyBank";
import Playfield from "./Playfield";
import StatRows from "./StatRows";

/**
 * Big playfield + slim side panel.
 *  - lg and up: playfield fills the screen, piggy bank + stats in a narrow right column.
 *  - smaller: compact pig HUD above a full-width playfield, stats below.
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
  hud: { total: ReactNode; caption?: ReactNode; bounceKey?: number; extra?: ReactNode };
}) {
  return (
    <div className="flex flex-col gap-4 lg:h-[calc(100dvh-7rem)] lg:min-h-[620px] lg:flex-row lg:gap-8">
      <div className="flex items-center gap-3 lg:hidden">
        <PigSvg className="w-16 shrink-0" bounceKey={hud.bounceKey} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-2xl tabular-nums">{hud.total}</p>
          {hud.caption && <p className="truncate font-pixel text-base text-teal-dark">{hud.caption}</p>}
        </div>
        {hud.extra}
      </div>

      <Playfield className="min-h-[calc(100dvh-11rem)] flex-1 lg:min-h-0">{playfield}</Playfield>

      <aside className="hidden w-[280px] shrink-0 flex-col justify-between gap-8 lg:flex xl:w-[320px]">
        {aside}
        {stats.length > 0 && <StatRows rows={stats} />}
      </aside>

      {stats.length > 0 && <StatRows rows={stats} className="lg:hidden" />}
    </div>
  );
}
