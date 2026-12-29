import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "../components/Navbar";
import { api } from "../services/api";
import type { Stats } from "../types";
import { CATEGORY_META } from "../utils/categories";

const steps = [
  { n: "1", text: "Seven real items. Same ones for everyone, every day." },
  { n: "2", text: "Guess each price. One shot per item." },
  { n: "3", text: "Closer = more points. Up to 700. Share your score." },
];

export default function Home() {
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => {
    api.stats().then(setStats).catch(() => undefined);
  }, []);

  return (
    <section className="space-y-10 py-6 text-center">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        <Logo size="lg" />
        <p className="font-display text-2xl font-bold text-ink-soft sm:text-3xl">How out of touch are you?</p>
      </motion.div>

      <div className="flex flex-wrap justify-center gap-2" aria-hidden>
        {Object.values(CATEGORY_META).map((c, i) => (
          <motion.span
            key={c.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i }}
            className="rounded-full border-2 border-ink px-3 py-1 text-sm font-semibold"
            style={{ background: c.color }}
          >
            {c.emoji} {c.label}
          </motion.span>
        ))}
      </div>

      <div className="space-y-3">
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="inline-block">
          <Link
            to="/daily"
            className="inline-block rounded-2xl border-2 border-ink bg-tag px-10 py-4 font-display text-2xl font-extrabold text-cream tag-shadow"
          >
            {stats?.played_today ? "See today's results" : "Play today's game"}
          </Link>
        </motion.div>
        {stats && stats.current_streak > 0 && (
          <p className="font-semibold">🔥 {stats.current_streak}-day streak</p>
        )}
      </div>

      <ol className="mx-auto grid max-w-xl gap-3 text-left sm:grid-cols-3">
        {steps.map((s) => (
          <li key={s.n} className="rounded-2xl border-2 border-ink bg-paper p-4 tag-shadow-sm">
            <span className="font-display text-3xl font-extrabold text-tag">{s.n}</span>
            <p className="mt-1 text-sm font-medium">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
