import { motion } from "framer-motion";
import type { PublicItem } from "../types";
import { CATEGORY_META } from "../utils/categories";

/** The item being priced, shown on the dark screen. `compact` shrinks it during the reveal. */
export default function GameCard({ item, index, count, compact = false }: { item: PublicItem; index: number; count: number; compact?: boolean }) {
  const meta = CATEGORY_META[item.category];
  return (
    <motion.div
      key={item.id}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="flex flex-col items-center gap-4 text-center text-cream"
    >
      <p className="flex items-center gap-2 font-pixel text-base text-cream/80">
        <span aria-hidden className="size-2.5" style={{ background: meta.color }} />
        {meta.label} · {index + 1}/{count}
      </p>

      {item.image_url ? (
        <img
          src={item.image_url}
          alt={item.title}
          referrerPolicy="no-referrer"
          className={`border-4 border-cream object-cover transition-all ${compact ? "h-20 w-28" : "h-36 w-52 sm:h-40 sm:w-60"}`}
        />
      ) : (
        <span aria-hidden className={`leading-none transition-all ${compact ? "text-5xl" : "text-[88px] sm:text-[104px]"}`}>
          {meta.emoji}
        </span>
      )}

      <h2 className="font-display text-sm leading-6 sm:text-base sm:leading-7">
        {item.title}
        {!compact && (
          <>
            <br />
            <span className="text-sun">What's it worth?</span>
          </>
        )}
      </h2>
      {!compact && item.description && <p className="max-w-[30ch] text-xl leading-6 text-cream/75">{item.description}</p>}
      {item.image_credit && <p className="font-pixel text-xs text-cream/50">Photo: {item.image_credit}</p>}
    </motion.div>
  );
}
