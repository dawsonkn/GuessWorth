import type { ReactNode } from "react";
import ConsoleLayout from "./ConsoleLayout";
import PiggyBank from "./PiggyBank";

/** Loading / empty / error states, still inside the console frame. */
export default function ScreenMessage({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <ConsoleLayout
      hud={{ total: "--" }}
      playfield={
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center text-cream">
          <p className="font-display text-base leading-7">{title}</p>
          {children && <div className="text-xl text-cream/75">{children}</div>}
        </div>
      }
      aside={<PiggyBank total="--" />}
      stats={[]}
    />
  );
}
