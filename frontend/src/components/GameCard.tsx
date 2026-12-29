import { motion } from "framer-motion";
import type { PublicItem } from "../types";
import { CATEGORY_META } from "../utils/categories";

export default function GameCard({ item, index, count }: { item: PublicItem; index: number; count: number }) {
  const meta = CATEGORY_META[item.category];
  return (
    <motion.article
      key={item.id}
      initial={{ opacity: 0, y: 24, rotate: -1.5 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      exit={{ opacity: 0, x: -40, rotate: -3 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="overflow-hidden rounded-3xl border-2 border-ink bg-paper tag-shadow"
    >
      <div className="relative grid aspect-[4/3] place-items-center sm:aspect-[16/9]" style={{ background: meta.color }}>
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : (
          <motion.span
            aria-hidden
            initial={{ scale: 0.6 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 12, delay: 0.1 }}
            className="text-8xl drop-shadow-[0_4px_0_rgba(29,27,47,0.25)] sm:text-9xl"
          >
            {meta.emoji}
          </motion.span>
        )}
        <span className="absolute left-3 top-3 rounded-full border-2 border-ink bg-paper px-3 py-1 text-xs font-bold">
          {meta.emoji} {meta.label}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-ink px-3 py-1 text-xs font-bold text-cream">
          {index + 1} / {count}
        </span>
        {item.image_credit && (
          <span className="absolute bottom-2 right-3 text-[10px] text-ink/70">Photo: {item.image_credit}</span>
        )}
      </div>
      <div className="space-y-1 p-5">
        <h2 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{item.title}</h2>
        {item.description && <p className="text-ink-soft">{item.description}</p>}
      </div>
    </motion.article>
  );
}
