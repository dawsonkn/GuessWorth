import type { ReactNode } from "react";

/** The framed dark screen. Fills the space it's given. */
export default function Playfield({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`playfield flex min-w-0 flex-col ${className}`}>
      <div className="playfield-grid flex flex-1 flex-col">{children}</div>
    </div>
  );
}
