import { motion } from "framer-motion";
import type { ReactNode } from "react";

const PIECE_COLORS = ["#D9A32E", "#B4472F", "#3F7F7A", "#77803A"];

/** Decorative falling T-piece. Re-keys to drop in again for each new item. */
export function FallingPiece({ dropKey, color = 0 }: { dropKey: string | number; color?: number }) {
  const fill = PIECE_COLORS[color % PIECE_COLORS.length];
  const cells = [
    [0, 0],
    [1, 0],
    [2, 0],
    [1, 1],
  ];
  return (
    <motion.div
      key={dropKey}
      aria-hidden
      initial={{ y: "-20cqw" }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 140, damping: 16 }}
      className="relative mx-auto h-[20cqw] w-[30cqw]"
    >
      {cells.map(([x, y]) => (
        <span
          key={`${x}${y}`}
          className="block absolute m-px"
          style={{ left: `${x * 10}cqw`, top: `${y * 10}cqw`, width: "calc(10cqw - 2px)", height: "calc(10cqw - 2px)", background: fill }}
        />
      ))}
    </motion.div>
  );
}

/** The framed dark grid screen at the centre of every view. */
export default function Playfield({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`playfield w-full shrink-0 md:w-[420px] ${className}`}>
      <div className="playfield-grid flex min-h-[150cqw] flex-col md:min-h-[800px]">{children}</div>
    </div>
  );
}

export { PIECE_COLORS };
