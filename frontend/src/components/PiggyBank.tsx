import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect } from "react";

/** Pixel pig from the Den Console design (18px grid, 20 x 19 cells). */
const OUTLINE =
  "M108 108h108v18h-108zM72 126h36v18h-36zM216 126h36v18h-36zM270 126h36v18h-36zM54 144h18v18h-18zM252 144h36v18h-36zM306 144h18v36h-18zM36 162h18v36h-18zM0 180h18v36h-18zM324 180h36v18h-36zM18 198h18v18h-18zM342 198h18v54h-18zM36 216h18v54h-18zM306 234h36v18h-36zM306 252h18v18h-18zM54 270h18v18h-18zM288 270h18v18h-18zM72 288h18v54h-18zM270 288h18v54h-18zM126 306h18v18h-18zM216 306h18v18h-18zM90 324h54v18h-54zM216 324h54v18h-54zM126 126h72v18h-72zM252 180h18v36h-18z";
const BODY =
  "M108 126h18v18h-18zM198 126h18v18h-18zM72 144h180v18h-180zM288 144h18v18h-18zM54 162h18v18h-18zM108 162h198v18h-198zM54 180h18v18h-18zM90 180h162v18h-162zM270 180h54v18h-54zM36 198h216v18h-216zM270 198h36v18h-36zM54 216h252v18h-252zM54 234h252v18h-252zM72 252h234v18h-234zM108 270h162v18h-162z";
const SHINE = "M72 162h36v18h-36zM72 180h18v18h-18z";
const SNOUT = "M306 198h36v36h-36z";
const BELLY =
  "M54 252h18v18h-18zM72 270h36v18h-36zM270 270h18v18h-18zM90 288h180v18h-180zM90 306h36v18h-36zM234 306h36v18h-36z";
export const COIN_PATH = "M153 0h18v9h9v18h-9v9h-18v-9h-9v-18h9z";

/** `data-pig-target` marks where flying coins land. `bounceKey` changes make the pig hop. */
export function PigSvg({ className = "", bounceKey = 0 }: { className?: string; bounceKey?: number }) {
  return (
    <motion.div
      key={bounceKey}
      data-pig-target
      className={className}
      initial={bounceKey ? { scaleX: 1.12, scaleY: 0.86 } : false}
      animate={{ scaleX: 1, scaleY: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 9 }}
      style={{ transformOrigin: "50% 100%" }}
    >
      <svg viewBox="-2 104 364 240" className="block w-full" aria-hidden shapeRendering="crispEdges">
        <path d={BODY} fill="#D98E7C" />
        <path d={SHINE} fill="#F6D5C8" />
        <path d={SNOUT} fill="#F0B5A5" />
        <path d={BELLY} fill="#B4665A" />
        <path d={OUTLINE} fill="#1F2421" />
      </svg>
    </motion.div>
  );
}

export function CountUp({ value }: { value: number }) {
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => Math.round(v).toString());
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.6, ease: "easeOut" });
    return () => c.stop();
  }, [value, mv]);
  return <motion.span>{text}</motion.span>;
}

export default function PiggyBank({
  total,
  max,
  caption,
  bounceKey,
  label = "Piggy bank",
}: {
  total: number | string;
  max?: number;
  caption?: string | null;
  bounceKey?: number;
  label?: string;
}) {
  return (
    <div className="flex flex-col gap-6">
      <p className="font-display text-sm">{label}</p>
      <PigSvg className="w-full" bounceKey={bounceKey} />
      <div className="flex flex-col gap-2">
        <p className="font-display text-4xl tracking-tighter tabular-nums">
          {typeof total === "number" ? <CountUp value={total} /> : total}
          {max !== undefined && <span className="text-lg text-ink-soft">/{max}</span>}
        </p>
        {caption && <p className="font-pixel text-lg text-teal-dark">{caption}</p>}
      </div>
    </div>
  );
}
