import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { COIN_PATH } from "./PiggyBank";

export type Burst = { key: string; count: number };
type Coin = { id: string; from: { x: number; y: number }; to: { x: number; y: number }; delay: number; jitter: number };

const SIZE = 28;

/**
 * Flies `count` pixel coins from the points badge (#points-badge) into whichever pig
 * ([data-pig-target]) is visible, then calls onDone so the bank can update.
 */
export default function CoinBurst({ burst, onDone }: { burst: Burst | null; onDone: () => void }) {
  const [coins, setCoins] = useState<Coin[]>([]);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (!burst) return;
    const src = document.getElementById("points-badge")?.getBoundingClientRect();
    const pig = [...document.querySelectorAll<HTMLElement>("[data-pig-target]")]
      .map((el) => el.getBoundingClientRect())
      .find((r) => r.width > 0);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!src || !pig || burst.count === 0 || reduced) {
      doneRef.current();
      return;
    }
    const from = { x: src.left + src.width / 2 - SIZE / 2, y: src.top + src.height / 2 - SIZE / 2 };
    const to = { x: pig.left + pig.width * 0.45 - SIZE / 2, y: pig.top + pig.height * 0.05 - SIZE / 2 };
    setCoins(
      Array.from({ length: burst.count }, (_, i) => ({
        id: `${burst.key}-${i}`,
        from,
        to,
        delay: i * 0.09,
        jitter: (i % 2 ? 1 : -1) * (12 + ((i * 17) % 28)),
      })),
    );
  }, [burst]);

  if (!coins.length) return null;
  return createPortal(
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40">
      {coins.map((c, i) => {
        const peakY = Math.min(c.from.y, c.to.y) - 40;
        return (
          <motion.svg
            key={c.id}
            viewBox="142 -2 40 40"
            width={SIZE}
            height={SIZE}
            shapeRendering="crispEdges"
            className="absolute left-0 top-0"
            initial={{ x: c.from.x, y: c.from.y, scale: 0.4, opacity: 0 }}
            animate={{
              x: [c.from.x, (c.from.x + c.to.x) / 2 + c.jitter, c.to.x],
              y: [c.from.y, peakY, c.to.y],
              scale: [0.4, 1.15, 0.7],
              opacity: [0, 1, 1],
            }}
            transition={{ duration: 0.75, delay: c.delay, ease: "easeInOut" }}
            onAnimationComplete={() => {
              if (i === coins.length - 1) {
                setCoins([]);
                doneRef.current();
              }
            }}
          >
            <path d={COIN_PATH} fill="#D9A32E" stroke="#1F2421" strokeWidth={4} />
          </motion.svg>
        );
      })}
    </div>,
    document.body,
  );
}
