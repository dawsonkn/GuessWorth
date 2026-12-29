import { motion } from "framer-motion";
import type { PublicItem } from "../types";
import { CATEGORY_META } from "../utils/categories";

/** The item being priced. `compact` shrinks it while the answer is revealed. */
export default function GameCard({ item, compact = false }: { item: PublicItem; compact?: boolean }) {
  const meta = CATEGORY_META[item.category];
  return (
    <motion.div
      key={item.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="flex flex-col items-center gap-5 text-center text-cream"
    >
      {item.image_url ? (
        <img
          src={item.image_url}
          alt={item.title}
          referrerPolicy="no-referrer"
          className={`border-4 border-cream object-cover transition-all ${compact ? "h-24 w-32" : "h-44 w-64 lg:h-56 lg:w-80"}`}
        />
      ) : (
        <span aria-hidden className={`leading-none transition-all ${compact ? "text-6xl" : "text-[96px] lg:text-[128px]"}`}>
          {meta.emoji}
        </span>
      )}
      <h2 className={`max-w-[24ch] font-display ${compact ? "text-sm leading-6 lg:text-base lg:leading-7" : "text-base leading-7 lg:text-xl lg:leading-9"}`}>
        {item.title}
      </h2>
      {!compact && (
        <>
          {item.description && <p className="max-w-[34ch] text-xl leading-6 text-cream/75 lg:text-2xl lg:leading-7">{item.description}</p>}
          <p className="font-display text-sm text-sun lg:text-base">What's it worth?</p>
        </>
      )}
      {item.image_credit && <p className="font-pixel text-xs text-cream/50">Photo: {item.image_credit}</p>}
    </motion.div>
  );
}
